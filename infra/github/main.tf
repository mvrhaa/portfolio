# The repository of murha.me and everything around it that is set in
# GitHub's settings: the site on Pages at its domain, who may deploy it,
# what protects main, and the security features. Change it here, not by
# hand in Settings, and a pull request shows what changes.

resource "github_repository" "site" {
  #checkov:skip=CKV_GIT_1:a portfolio is public on purpose: the code and its CI are what it shows
  name         = var.repository
  description  = "murha.me: a portfolio that boots like a small OS. React, TypeScript, signed container image, DevSecOps CI."
  homepage_url = "https://${var.domain}"
  visibility   = "public"
  topics       = ["portfolio", "react", "typescript", "devsecops", "github-pages", "docker", "cosign"]

  has_issues      = true
  has_discussions = false
  has_projects    = false
  has_wiki        = false

  # merge commits only: every milestone stays one visible branch in history
  allow_merge_commit     = true
  allow_squash_merge     = false
  allow_rebase_merge     = false
  delete_branch_on_merge = true

  security_and_analysis {
    secret_scanning {
      status = "enabled"
    }
    secret_scanning_push_protection {
      status = "enabled"
    }
  }

  # a repository is never destroyed by a plan gone wrong
  lifecycle {
    prevent_destroy = true
  }
}

resource "github_repository_vulnerability_alerts" "site" {
  repository = github_repository.site.name
  enabled    = true
}

# the site: built by .github/workflows/deploy.yml, at its own domain
resource "github_repository_pages" "site" {
  repository = github_repository.site.name
  build_type = "workflow"
  cname      = var.domain
}

resource "github_repository_dependabot_security_updates" "site" {
  repository = github_repository.site.name
  enabled    = true
}

# Pages publishes through this environment: only main may deploy
resource "github_repository_environment" "pages" {
  repository  = github_repository.site.name
  environment = "github-pages"

  deployment_branch_policy {
    protected_branches     = false
    custom_branch_policies = true
  }
}

resource "github_repository_environment_deployment_policy" "pages_main" {
  repository     = github_repository.site.name
  environment    = github_repository_environment.pages.environment
  branch_pattern = "main"
}

# main changes only through a pull request whose checks all passed, and
# its history is never rewritten or deleted
resource "github_repository_ruleset" "main" {
  name        = "main"
  repository  = github_repository.site.name
  target      = "branch"
  enforcement = "active"

  conditions {
    ref_name {
      include = ["~DEFAULT_BRANCH"]
      exclude = []
    }
  }

  rules {
    deletion         = true
    non_fast_forward = true

    pull_request {
      required_approving_review_count   = 0
      required_review_thread_resolution = true
    }

    required_status_checks {
      strict_required_status_checks_policy = true

      dynamic "required_check" {
        for_each = var.required_checks
        content {
          context = required_check.value
          # GitHub Actions
          integration_id = 15368
        }
      }
    }
  }
}

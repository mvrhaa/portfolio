# Everything here existed before it was written down: the first apply takes
# it over instead of creating it again. With these, the state can be lost
# and rebuilt with one plan, so it is not kept anywhere but locally.

import {
  to = github_repository.site
  id = var.repository
}

import {
  to = github_repository_environment.pages
  id = "${var.repository}:github-pages"
}

import {
  to = github_repository_pages.site
  id = var.repository
}

# made by GitHub when Pages was switched on; its id is in
# gh api repos/mvrhaa/portfolio/environments/github-pages/deployment-branch-policies
import {
  to = github_repository_environment_deployment_policy.pages_main
  id = "${var.repository}:github-pages:71606060"
}

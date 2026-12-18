# infra/github

The repository of murha.me and its settings as Terraform, with the `integrations/github` provider: the repository itself, GitHub Pages at the domain, the `github-pages` environment that only `main` may deploy through, the ruleset that protects `main`, and the security features (vulnerability alerts, Dependabot security updates, secret scanning with push protection).

There is no server: the site is on GitHub Pages, so this is the infrastructure there is.

## Use

With a token of an account that administers the repository:

```sh
cd infra/github
terraform init
GITHUB_TOKEN=$(gh auth token) terraform plan
GITHUB_TOKEN=$(gh auth token) terraform apply
```

The first plan imports what already existed (`imports.tf`) instead of creating it again.

## State

The state stays on the machine that runs Terraform and is ignored by git. It holds nothing that cannot be read back: every resource is either imported in `imports.tf` or created by the first apply, so a lost state is rebuilt with one more plan. A shared backend would only start to matter with more than one person applying.

## Checks

`.github/workflows/infra.yml` runs `terraform fmt`, `validate` and tflint here, and Checkov over this folder, the workflows and the Dockerfile, on every pull request. Nothing in CI applies: the token that can change the repository's settings stays with the person who runs `apply`.

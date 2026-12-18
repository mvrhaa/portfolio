terraform {
  required_version = ">= 1.9"

  required_providers {
    github = {
      source  = "integrations/github"
      version = "~> 6.13"
    }
  }
}

# The token comes from GITHUB_TOKEN, never from a file here:
#   GITHUB_TOKEN=$(gh auth token) terraform plan
provider "github" {
  owner = var.owner
}

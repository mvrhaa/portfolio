variable "owner" {
  description = "The GitHub account the repository belongs to."
  type        = string
  default     = "mvrhaa"
}

variable "repository" {
  description = "The repository of the site."
  type        = string
  default     = "portfolio"
}

variable "domain" {
  description = "The domain GitHub Pages serves the site at."
  type        = string
  default     = "murha.me"
}

variable "required_checks" {
  description = "Jobs that must pass before anything is merged into main."
  type        = list(string)
  default = [
    "check",
    "image",
    "semgrep",
    "gitleaks",
    "analyze (javascript-typescript)",
    "analyze (actions)",
    "terraform",
    "checkov",
  ]
}

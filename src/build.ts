/** Which commit this copy of the site was built from, and when. */
export const build = __BUILD__

/** The first seven characters, as git and the image tags shorten it. */
export const shortCommit =
  build.commit === 'dev' ? 'dev' : build.commit.slice(0, 7)

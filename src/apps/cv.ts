export const CV_URL = '/cv.pdf'

export function downloadCv() {
  const link = document.createElement('a')
  link.href = CV_URL
  link.download = 'cv.pdf'
  link.click()
}

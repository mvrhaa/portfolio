import { restartBoot } from '@/boot/bootOnce'
import { forgetWindows } from '@/wm/windowStore'

/** Plays the boot screen again and comes back to the starting windows. */
export function reboot() {
  forgetWindows()
  restartBoot()
}

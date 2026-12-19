import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { createElement } from "react"
import { afterEach, vi } from "vitest"

// next/image needs the Next runtime; a plain <img> is enough for jsdom.
vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    const imgProps = { ...props }
    delete imgProps.fill
    return createElement("img", imgProps)
  },
}))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

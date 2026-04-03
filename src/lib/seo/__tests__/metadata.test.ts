import { describe, it, expect } from "vitest"
import { buildMetadata } from "../metadata"

describe("buildMetadata", () => {
  it("returns title with product name suffix", () => {
    const meta = buildMetadata({ title: "Pricing" })
    expect(meta.title).toBe("Pricing | MyProduct")
  })
  it("uses config description as default", () => {
    const meta = buildMetadata({})
    expect(meta.description).toBeDefined()
  })
  it("allows override of description", () => {
    const meta = buildMetadata({ description: "Custom desc" })
    expect(meta.description).toBe("Custom desc")
  })
  it("includes openGraph fields", () => {
    const meta = buildMetadata({ title: "Test" })
    expect(meta.openGraph).toBeDefined()
  })
  it("includes twitter card", () => {
    const meta = buildMetadata({})
    expect(meta.twitter).toBeDefined()
  })
})

import { describe, it, expect } from "vitest"
import { resolveTierFromPriceId, hasFeatureAccess, getTierIndex } from "../require-tier"

describe("resolveTierFromPriceId", () => {
  it("resolves monthly price to tier", () => {
    const tier = resolveTierFromPriceId("price_starter_monthly")
    expect(tier?.name).toBe("Starter")
  })
  it("resolves annual price to tier", () => {
    const tier = resolveTierFromPriceId("price_pro_annual")
    expect(tier?.name).toBe("Pro")
  })
  it("returns null for unknown price", () => {
    expect(resolveTierFromPriceId("price_unknown")).toBeNull()
  })
})

describe("getTierIndex", () => {
  it("returns 0 for Starter", () => { expect(getTierIndex("price_starter_monthly")).toBe(0) })
  it("returns 1 for Pro", () => { expect(getTierIndex("price_pro_monthly")).toBe(1) })
  it("returns -1 for unknown", () => { expect(getTierIndex("price_unknown")).toBe(-1) })
})

describe("hasFeatureAccess", () => {
  it("allows when under limit", () => { expect(hasFeatureAccess("widgets", 3, "price_starter_monthly")).toBe(true) })
  it("denies when at limit", () => { expect(hasFeatureAccess("widgets", 5, "price_starter_monthly")).toBe(false) })
  it("allows unlimited for Pro", () => { expect(hasFeatureAccess("widgets", 99999, "price_pro_monthly")).toBe(true) })
  it("allows unknown features", () => { expect(hasFeatureAccess("unknown_feature", 100, "price_starter_monthly")).toBe(true) })
})

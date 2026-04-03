import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Heading,
  Text,
  Link,
  Section,
} from "@react-email/components"
import { config } from "@/product.config"

interface TrialEndingEmailProps {
  daysLeft: number
}

export function TrialEndingEmail({ daysLeft }: TrialEndingEmailProps) {
  const upgradeUrl = `https://${config.domain}/settings/billing`

  return (
    <Html>
      <Head />
      <Preview>Your {config.name} trial ends in {String(daysLeft)} day{daysLeft === 1 ? "" : "s"}</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Section style={sectionStyle}>
            <Heading style={headingStyle}>
              Your trial ends in {daysLeft} day{daysLeft === 1 ? "" : "s"}
            </Heading>
            <Text style={textStyle}>
              Your free trial of {config.name} is coming to an end. To keep access
              to all features, upgrade to a paid plan before your trial expires.
            </Text>
            <Text style={textStyle}>
              Upgrading takes less than a minute and you&apos;ll keep everything
              you&apos;ve set up so far.
            </Text>
            <Link href={upgradeUrl} style={buttonStyle}>
              Upgrade Now
            </Link>
            <Text style={footerTextStyle}>
              Questions? We&apos;re here to help at{" "}
              <Link href={`mailto:${config.supportEmail}`} style={linkStyle}>
                {config.supportEmail}
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

const bodyStyle = {
  backgroundColor: "#f9fafb",
  fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  margin: "0",
  padding: "0",
}

const containerStyle = {
  backgroundColor: "#ffffff",
  margin: "40px auto",
  maxWidth: "560px",
  borderRadius: "8px",
  border: "1px solid #e5e7eb",
}

const sectionStyle = {
  padding: "40px",
}

const headingStyle = {
  color: "#111827",
  fontSize: "24px",
  fontWeight: "700",
  margin: "0 0 16px",
}

const textStyle = {
  color: "#374151",
  fontSize: "16px",
  lineHeight: "24px",
  margin: "0 0 16px",
}

const footerTextStyle = {
  color: "#6b7280",
  fontSize: "14px",
  lineHeight: "20px",
  margin: "24px 0 0",
}

const buttonStyle = {
  backgroundColor: "#111827",
  borderRadius: "6px",
  color: "#ffffff",
  display: "inline-block",
  fontSize: "16px",
  fontWeight: "600",
  padding: "12px 24px",
  textDecoration: "none",
  margin: "8px 0 16px",
}

const linkStyle = {
  color: "#111827",
}

import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Heading,
  Text,
  Section,
} from "@react-email/components"
import { config } from "@/product.config"

export function AccountDeletedEmail() {
  return (
    <Html>
      <Head />
      <Preview>Your {config.name} account has been deleted</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Section style={sectionStyle}>
            <Heading style={headingStyle}>Account Deleted</Heading>
            <Text style={textStyle}>
              Your {config.name} account has been permanently deleted. All your data has been
              removed from our systems.
            </Text>
            <Text style={textStyle}>
              If you had an active subscription, it has been cancelled. Any applicable refunds
              will be processed according to our refund policy.
            </Text>
            <Text style={footerTextStyle}>
              We&apos;re sorry to see you go. If you change your mind, you&apos;re always
              welcome to create a new account at {config.domain}.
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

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

interface WelcomeEmailProps {
  userEmail?: string
}

export function WelcomeEmail({ userEmail }: WelcomeEmailProps) {
  const dashboardUrl = `https://${config.domain}/dashboard`

  return (
    <Html>
      <Head />
      <Preview>Welcome to {config.name} — let&apos;s get started</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Section style={sectionStyle}>
            <Heading style={headingStyle}>Welcome to {config.name}!</Heading>
            <Text style={textStyle}>
              {userEmail ? `Hi there,` : "Hi there,"}
            </Text>
            <Text style={textStyle}>
              You&apos;re now set up and ready to go. {config.tagline}
            </Text>
            <Text style={textStyle}>
              Head to your dashboard to get started:
            </Text>
            <Link href={dashboardUrl} style={buttonStyle}>
              Go to Dashboard
            </Link>
            <Text style={footerTextStyle}>
              If you have any questions, reply to this email or contact us at{" "}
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

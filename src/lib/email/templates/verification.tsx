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

interface VerificationEmailProps {
  verificationUrl: string
  action: 'delete' | 'export'
}

export function VerificationEmail({ verificationUrl, action }: VerificationEmailProps) {
  const isDelete = action === 'delete'

  return (
    <Html>
      <Head />
      <Preview>
        {isDelete
          ? `Confirm account deletion for ${config.name}`
          : `Confirm data export for ${config.name}`}
      </Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Section style={sectionStyle}>
            <Heading style={headingStyle}>
              {isDelete ? 'Confirm Account Deletion' : 'Confirm Data Export'}
            </Heading>
            <Text style={textStyle}>
              {isDelete
                ? 'You requested to permanently delete your account. Click the button below to confirm. This action cannot be undone.'
                : 'You requested an export of all your data. Click the button below to download your data as a JSON file.'}
            </Text>
            <Text style={textStyle}>This link expires in 24 hours.</Text>
            <Link href={verificationUrl} style={isDelete ? dangerButtonStyle : buttonStyle}>
              {isDelete ? 'Delete My Account' : 'Export My Data'}
            </Link>
            <Text style={footerTextStyle}>
              If you did not request this, you can ignore this email. Your account is safe.
            </Text>
            <Text style={footerTextStyle}>
              Questions? Contact us at{' '}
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

const dangerButtonStyle = {
  ...buttonStyle,
  backgroundColor: "#dc2626",
}

const linkStyle = {
  color: "#111827",
}

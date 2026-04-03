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

interface TransferInviteEmailProps {
  transferUrl: string
  fromEmail: string
  productName: string
}

export function TransferInviteEmail({ transferUrl, fromEmail, productName }: TransferInviteEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{`${fromEmail} wants to transfer their ${productName} account to you`}</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Section style={sectionStyle}>
            <Heading style={headingStyle}>Account Transfer Invitation</Heading>
            <Text style={textStyle}>
              <strong>{fromEmail}</strong> wants to transfer ownership of their {productName} account to you.
              This includes their profile, data, and active subscription.
            </Text>
            <Text style={textStyle}>Click below to accept the transfer. This link expires in 24 hours.</Text>
            <Link href={transferUrl} style={buttonStyle}>Accept Transfer</Link>
            <Text style={footerTextStyle}>
              If you don&apos;t recognize this request, you can safely ignore this email.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

const bodyStyle = { backgroundColor: "#f9fafb", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", margin: "0", padding: "0" }
const containerStyle = { backgroundColor: "#ffffff", margin: "40px auto", maxWidth: "560px", borderRadius: "8px", border: "1px solid #e5e7eb" }
const sectionStyle = { padding: "40px" }
const headingStyle = { color: "#111827", fontSize: "24px", fontWeight: "700" as const, margin: "0 0 16px" }
const textStyle = { color: "#374151", fontSize: "16px", lineHeight: "24px", margin: "0 0 16px" }
const footerTextStyle = { color: "#6b7280", fontSize: "14px", lineHeight: "20px", margin: "24px 0 0" }
const buttonStyle = { backgroundColor: "#111827", borderRadius: "6px", color: "#ffffff", display: "inline-block" as const, fontSize: "16px", fontWeight: "600" as const, padding: "12px 24px", textDecoration: "none", margin: "8px 0 16px" }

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

interface TransferCompleteEmailProps {
  productName: string
  role: 'sender' | 'recipient'
}

export function TransferCompleteEmail({ productName, role }: TransferCompleteEmailProps) {
  const isSender = role === 'sender'

  return (
    <Html>
      <Head />
      <Preview>{isSender ? `Your ${productName} account has been transferred` : `Welcome to ${productName}`}</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Section style={sectionStyle}>
            <Heading style={headingStyle}>
              {isSender ? 'Account Transferred' : 'Account Transfer Complete'}
            </Heading>
            <Text style={textStyle}>
              {isSender
                ? `Your ${productName} account has been successfully transferred to the new owner. Your data, profile, and subscription have been migrated. You no longer have access to this account.`
                : `You are now the owner of a ${productName} account. All data, profile information, and the active subscription have been transferred to you. Log in to get started.`}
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

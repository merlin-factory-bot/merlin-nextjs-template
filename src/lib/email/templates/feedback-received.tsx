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

export function FeedbackReceivedEmail() {
  return (
    <Html>
      <Head />
      <Preview>Thanks for your feedback — we read every response</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Section style={sectionStyle}>
            <Heading style={headingStyle}>Thanks for your feedback!</Heading>
            <Text style={textStyle}>
              We received your message and really appreciate you taking the time
              to share it with us.
            </Text>
            <Text style={textStyle}>
              Our team reads every piece of feedback. If your message requires a
              response, we&apos;ll get back to you within 1 business day.
            </Text>
            <Text style={footerTextStyle}>
              In the meantime, if you have anything urgent, reach us directly at{" "}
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

const linkStyle = {
  color: "#111827",
}

import { Body, Head, Html, Section, Text } from '@react-email/components';
import type { ReactElement } from 'react';

export interface ExampleHelloEmailProps {
  name: string;
}

export function ExampleHelloEmail({ name }: ExampleHelloEmailProps): ReactElement {
  return (
    <Html lang="en">
      <Head />
      <Body>
        <Section>
          <Text>Hello, {name}.</Text>
          <Text>This is an example transactional email from the API starter kit.</Text>
        </Section>
      </Body>
    </Html>
  );
}

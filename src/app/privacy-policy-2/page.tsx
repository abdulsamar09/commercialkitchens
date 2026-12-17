import { permanentRedirect } from 'next/navigation';

export default function LegacyPrivacyPolicyRedirect() {
  permanentRedirect('/privacy-policy');
}

import type { Metadata } from 'next';
import { getProductById } from '@/lib/catalog';
import { RequestQuoteClient } from '@/components/RequestQuoteClient';

export const metadata: Metadata = {
  title: 'Request a Commercial Equipment Quote',
  description:
    'Submit an itemized quote request for commercial restaurant equipment. Connected for Monday.com CRM sales routing.',
};

interface RequestAQuotePageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function RequestAQuotePage({ searchParams }: RequestAQuotePageProps) {
  const sp = await searchParams;
  const itemId = typeof sp.item === 'string' ? sp.item : '';
  const product = itemId ? getProductById(itemId) : undefined;

  return (
    <RequestQuoteClient
      prefillEquipment={product ? `${product.manufacturer} — ${product.title}` : ''}
      prefillModelOrItem={product ? product.model || product.itemNumber || product.id : ''}
    />
  );
}

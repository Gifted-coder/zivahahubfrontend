import { SalesLedgerView } from '@/components/SalesLedgerView';

export default function OrdersPage() {
  return (
    <SalesLedgerView
      title="Orders"
      subtitle="Click any order to track payment references, fulfilment, and buyer delivery status"
      variant="orders"
    />
  );
}

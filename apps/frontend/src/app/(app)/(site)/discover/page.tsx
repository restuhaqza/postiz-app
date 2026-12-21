export const dynamic = 'force-dynamic';
import { Metadata } from 'next';
import { DiscoveryPanel } from '@gitroom/frontend/components/discovery/discovery.panel';
import { isGeneralServerSide } from '@gitroom/helpers/utils/is.general.server.side';

export const metadata: Metadata = {
  title: `${isGeneralServerSide() ? 'Postiz' : 'Gitroom'} Discover`,
  description: '',
};

export default async function Index() {
  return <DiscoveryPanel />;
}

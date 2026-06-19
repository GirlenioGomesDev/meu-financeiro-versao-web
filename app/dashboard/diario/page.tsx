import { CrudModule } from '@/components/modules/CrudModule';
import { moduleConfigs } from '@/components/modules/configs';
export default function Page() { return <CrudModule config={moduleConfigs.diario} />; }

import PageHeader from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import WarehouseListDataTable from "@/components/pages/warehouse/components/WarehouseListDataTable.tsx";

const WarehouseListPage = () => {

    return (
        <>
            <PageHeader title="Warehouse" subtitle="Stock" />
            <Panel>
                <WarehouseListDataTable />
            </Panel>
        </>
    )
}

export default WarehouseListPage
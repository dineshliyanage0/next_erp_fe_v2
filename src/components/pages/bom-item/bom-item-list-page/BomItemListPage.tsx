import PageHeader from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import BomItemsListDataTable from "./components/BomItemsListDataTable";

const BomItemListPage = () => {

    return (
        <>
            <PageHeader title="BOM Items" subtitle="Stock" />

            <Panel>
                <BomItemsListDataTable />
            </Panel>
        </>
    )
}

export default BomItemListPage
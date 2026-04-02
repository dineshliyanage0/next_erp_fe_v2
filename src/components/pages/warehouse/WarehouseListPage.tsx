import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import WarehouseListDataTable from "@/components/pages/warehouse/components/WarehouseListDataTable.tsx";
import NewWarehouseModal from "./components/NewWarehouseModal";

const WarehouseListPage = () => {
    const addNewWarehouseDisclosure = useDisclosure()

    const pageActions: PageHeaderActions = [
            {
                text: "Add Item",
                onClick: () => {
                    addNewWarehouseDisclosure.onOpen()
                },
                buttonVariant: "default"
            }
        ]
        
    return (
        <>
            <PageHeader title="Warehouse" subtitle="Stock" actions={pageActions} />
            <Panel>
                <WarehouseListDataTable />
            </Panel>
            <NewWarehouseModal disclosure={addNewWarehouseDisclosure}/>
        </>
    )
}

export default WarehouseListPage
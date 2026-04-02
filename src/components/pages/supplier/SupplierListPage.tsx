import { useNavigate } from "react-router-dom";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import SupplierListDataTable from "@/components/pages/supplier/components/SupplierListDataTable.tsx";
import AddNewSupplier from "./components/AddNewSupplier";
import useDisclosureState from "@/components/hooks/useDisclosureState";

const SupplierListPage = () => {
    const navigate = useNavigate();
    const disclosure = useDisclosureState()

    const pageActions: PageHeaderActions = [
        {
            text: "Add Supplier",
            onClick: () => {
                disclosure.onOpen()
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Suppliers" subtitle="Purchasing" actions={pageActions} />

            <Panel>
                <SupplierListDataTable />
            </Panel>
            <AddNewSupplier disclosure={disclosure} />
        </>
    )
}

export default SupplierListPage
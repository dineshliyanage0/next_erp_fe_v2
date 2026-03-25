import {useNavigate} from "react-router-dom";
import PageHeader, {PageHeaderActions} from "@/components/common/page-header/PageHeader.tsx";
import {Panel} from "@/components/common/panel/Panel.tsx";
import SupplierListDataTable from "@/components/pages/supplier/components/SupplierListDataTable.tsx";

const SupplierListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Supplier",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Suppliers" subtitle="Purchasing" actions={pageActions}/>

            <Panel>
                <SupplierListDataTable/>
            </Panel>
        </>
    )
}

export default SupplierListPage
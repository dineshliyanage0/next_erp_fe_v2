import PageHeader, {PageHeaderActions} from "@/components/common/page-header/PageHeader.tsx";
import {useNavigate} from "react-router-dom";
import {Panel} from "@/components/common/panel/Panel.tsx";
import PurchaseInvoiceListDataTable from "@/components/pages/purchase-invoice/components/PurchaseInvoiceListDataTable.tsx";

const PurchaseInvoiceListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Purchase Invoice",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Purchase Invoice" subtitle="Purchasing" actions={pageActions}/>

            <Panel>
                <PurchaseInvoiceListDataTable/>
            </Panel>
        </>
    )
}

export default PurchaseInvoiceListPage;
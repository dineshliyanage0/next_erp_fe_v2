import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import PurchaseReceiptListDataTable
    from "@/components/pages/purchase-receipt/components/PurchaseReceiptListDataTable.tsx";
import { useNavigate } from "react-router-dom";

const PurchaseReceiptListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Purchase Receipt",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader actions={pageActions} title="Purchase Receipt" subtitle="Purchasing" />

            <Panel>
                <PurchaseReceiptListDataTable />
            </Panel>
        </>
    )
}

export default PurchaseReceiptListPage;
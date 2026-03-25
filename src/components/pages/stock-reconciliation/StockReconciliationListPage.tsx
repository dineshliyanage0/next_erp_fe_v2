import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import StockReconciliationListDataTable from "@/components/pages/stock-reconciliation/components/StockReconciliationListDataTable.tsx";
import { useNavigate } from "react-router-dom";

const StockReconciliationListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Stock Reconciliation",
            onClick: () => {
                navigate("new")
            },
            buttonVariant:'default'
        }
    ]

    return (
        <>
            <PageHeader title="Stock Reconciliation" subtitle="Stock " actions={pageActions} />

            <Panel>
                <StockReconciliationListDataTable />
            </Panel>
        </>
    )
}

export default StockReconciliationListPage
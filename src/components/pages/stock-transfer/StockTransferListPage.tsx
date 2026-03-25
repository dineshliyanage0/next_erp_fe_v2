import {useNavigate} from "react-router-dom";
import PageHeader, {PageHeaderActions} from "@/components/common/page-header/PageHeader.tsx";
import {Panel} from "@/components/common/panel/Panel.tsx";
import StockTransferListDataTable from "@/components/pages/stock-transfer/components/StockTransferListDataTable.tsx";

const StockTransferListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Create Stock Transfer",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Stock Transfer" subtitle="Accounting" actions={pageActions}/>

            <Panel>
                <StockTransferListDataTable/>
            </Panel>
        </>
    )
}

export default StockTransferListPage
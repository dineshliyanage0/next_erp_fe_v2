import {useNavigate} from "react-router-dom";
import PageHeader, {PageHeaderActions} from "@/components/common/page-header/PageHeader.tsx";
import {Panel} from "@/components/common/panel/Panel.tsx";
import PurchaseOrderListDataTable from "@/components/pages/purchase-order/components/PurchaseOrderListDataTable.tsx";

const PurchaseOrderListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Purchase Order",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]


    return (
        <>
            <PageHeader title="Purchase Order" subtitle="Purchasing" actions={pageActions}/>

            <Panel>
                <PurchaseOrderListDataTable/>
            </Panel>
        </>
    )
}

export default PurchaseOrderListPage
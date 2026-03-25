import PageHeader, {PageHeaderActions} from "@/components/common/page-header/PageHeader.tsx";
import {useNavigate} from "react-router-dom";
import {Panel} from "@/components/common/panel/Panel.tsx";
import SalesOrderListDataTable from "@/components/pages/sales-order/components/SalesOrderListDataTable.tsx";

const SalesOrderListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Sales Order",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Sales Order" subtitle="Accounting" actions={pageActions}/>

            <Panel>
                <SalesOrderListDataTable/>
            </Panel>
        </>
    )
}

export default SalesOrderListPage
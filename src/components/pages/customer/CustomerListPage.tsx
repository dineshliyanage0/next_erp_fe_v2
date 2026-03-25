import {useNavigate} from "react-router-dom";
import PageHeader, {PageHeaderActions} from "@/components/common/page-header/PageHeader.tsx";
import {Panel} from "@/components/common/panel/Panel.tsx";
import CustomerListDataTable from "@/components/pages/customer/components/CustomerListDataTable.tsx";

const CustomerListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Customer",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Customer" subtitle="Accounting" actions={pageActions}/>

            <Panel>
                <CustomerListDataTable/>
            </Panel>
        </>
    )
}

export default CustomerListPage
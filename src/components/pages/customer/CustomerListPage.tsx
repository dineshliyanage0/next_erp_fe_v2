import { useNavigate } from "react-router-dom";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import CustomerListDataTable from "@/components/pages/customer/components/CustomerListDataTable.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import CreateNewCustomerDialog from "./components/CreateNewCustomerDialog";

const CustomerListPage = () => {
    const disclosure = useDisclosure()

    const pageActions: PageHeaderActions = [
        {
            text: "Add Customer",
            onClick: () => {
                disclosure.onOpen()
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Customer" subtitle="Accounting" actions={pageActions} />

            <Panel>
                <CustomerListDataTable />
            </Panel>
            <CreateNewCustomerDialog disclosure={disclosure} autoNavigate={true} />
        </>
    )
}

export default CustomerListPage
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import AccountsListDataTable from "./components/AccountsListDataTable";
import useDisclosure from "@/components/hooks/useDisclosure";
import CreateNewAccountDialog from "./components/CreateNewAccountDialog";

const AccountsListPage = () => {

    const disclosure = useDisclosure()

    const pageActions: PageHeaderActions = [
        {
            text: "Create Account",
            onClick: disclosure.onOpen,
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Accounts" subtitle="Accounting" actions={pageActions} />

            <CreateNewAccountDialog disclosure={disclosure} />

            <Panel>
                <AccountsListDataTable />
            </Panel>
        </>
    )
}

export default AccountsListPage
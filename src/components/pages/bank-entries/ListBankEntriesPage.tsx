import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import useDisclosure from "@/components/hooks/useDisclosure"
import CreateBankEntryModal from "./components/CreateBankEntryModal"
import BankEntryListDataTable from "./components/BankEntryListDataTable"
import { useNavigate } from "react-router-dom"

const ListBankEntriesPage = () => {
    const disclosure = useDisclosure()
    const navigate = useNavigate()

    const pageActions: PageHeaderActions = [
        {
            text: "New Bank Entry",
            onClick: disclosure.onOpen,
            buttonVariant: "default"
        },
        {
            text: "Bank Entry Report",
            onClick: () => { navigate('/app/report/bank-entries-report') },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <CreateBankEntryModal disclosure={disclosure} />
            <PageHeader actions={pageActions} title="Bank Entries" subtitle="Accounting" />
            <Panel>
                <BankEntryListDataTable />
            </Panel>
        </>
    )
}

export default ListBankEntriesPage
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import useDisclosure from "@/components/hooks/useDisclosure"
import CreateExpenseModal from "./components/CreateExpenseModal"
import ExpensesListDataTable from "./components/ExpensesListDataTable"

const ListExpensesPage = ()=>{
    const disclosure = useDisclosure()

    const pageActions: PageHeaderActions = [
        {
            text: "New Expense",
            onClick: disclosure.onOpen,
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <CreateExpenseModal disclosure={disclosure} />
            <PageHeader actions={pageActions} title="Expenses" subtitle="Accounting" />
            <Panel>
                <ExpensesListDataTable />
            </Panel>
        </>
    )
}

export default ListExpensesPage
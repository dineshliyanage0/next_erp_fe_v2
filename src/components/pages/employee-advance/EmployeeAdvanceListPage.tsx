import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import CreateEmployeeAdvance from "./components/CreateEmployeeAdvance";
import EmployeeAdvanceListDataTable from "./components/EmployeeAdvanceListDataTable";
const EmployeeListPage = () => {
    const disclosure = useDisclosure()

    const pageActions: PageHeaderActions = [
        {
            text: "Add Employee Advance",
            onClick: disclosure.onOpen,
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <CreateEmployeeAdvance disclosure={disclosure} />

            <PageHeader title="Employee Advance" subtitle="HR" actions={pageActions} />

            <Panel>
                <EmployeeAdvanceListDataTable />
            </Panel>
        </>
    )
}

export default EmployeeListPage
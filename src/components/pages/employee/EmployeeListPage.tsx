import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import useDisclosure from "@/components/hooks/useDisclosure";
import CreateEmployeeDialog from "./components/CreateEmployeeDialog";
import EmployeeListDataTable from "./components/EmployeeListDataTable";

const EmployeeListPage = () => {
    const disclosure = useDisclosure()

    const pageActions: PageHeaderActions = [
        {
            text: "Add Employee",
            onClick: disclosure.onOpen,
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <CreateEmployeeDialog disclosure={disclosure} />

            <PageHeader title="Employee" subtitle="HR" actions={pageActions} />

            <Panel>
                <EmployeeListDataTable />
            </Panel>
        </>
    )
}

export default EmployeeListPage
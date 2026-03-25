import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import useDisclosure from "@/components/hooks/useDisclosure"
import ShiftPeriodListDataTable from "./components/ShiftPeriodListDataTable"
import NewShiftPeriodModal from "./components/NewShiftPeriodModal"

const ShiftPeriodListPage = ()=>{
    const disclosure = useDisclosure()

    const pageActions: PageHeaderActions = [
        {
            text: "New Shift Period",
            onClick: disclosure.onOpen,
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <NewShiftPeriodModal disclosure={disclosure} />
            <PageHeader actions={pageActions} title="Shift Periods" subtitle="Fuel Management" />
            <Panel>
                <ShiftPeriodListDataTable />
            </Panel>
        </>
    )
}

export default ShiftPeriodListPage
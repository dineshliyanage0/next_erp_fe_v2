import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader"
import { Panel } from "@/components/common/panel/Panel"
import useDisclosure from "@/components/hooks/useDisclosure"
import CreateExcessPaymentModal from "../pumper/components/CreateExcessPaymentModal"
import ExcessPaymentListDataTable from "./componets/ExcessPaymentListDataTable"

const ListExcessPayment = () => {
    const disclosure = useDisclosure()

    const pageActions: PageHeaderActions = [
        {
            text: "Create Excess Payment",
            onClick: disclosure.onOpen,
            buttonVariant: "default"
        },
    ]

    return (
        <>
            <PageHeader actions={pageActions} title="Excess Payment" subtitle="Accounting" />
            <Panel>
                <ExcessPaymentListDataTable />
            </Panel>

            <CreateExcessPaymentModal disclosure={disclosure} />
        </>
    )
}

export default ListExcessPayment
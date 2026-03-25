import PageHeader, {PageHeaderActions} from "@/components/common/page-header/PageHeader.tsx";
import PettyCashList from "@/components/pages/petty-cash/components/PettyCashList.tsx";
import {Panel} from "@/components/common/panel/Panel.tsx";
import useDisclosure from "@/components/hooks/useDisclosure.tsx";
import CreateNewPettyCashDialog from "@/components/pages/petty-cash/components/CreateNewPettyCashDialog.tsx";

const PettyCashListPage = () => {
    const disclosure = useDisclosure()

    const pageActions: PageHeaderActions = [
        {
            text: "Add Petty Cash",
            onClick: disclosure.onOpen,
            buttonVariant: "default"
        }
    ]

    // const pageActions: PageHeaderActions = [
    //     {
    //         text: "Create New Petty Cash",
    //         onClick: () => {
    //             navigate("new")
    //         },
    //         buttonVariant: 'default'
    //     }
    // ]

    return (
        <>
            <CreateNewPettyCashDialog disclosure={disclosure}/>
            <PageHeader title="Petty Cash" subtitle="Accounting" actions={pageActions}/>

            <Panel>
                <PettyCashList/>
            </Panel>
        </>
    )
}

export default PettyCashListPage
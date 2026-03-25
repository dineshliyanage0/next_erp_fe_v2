import PageHeader from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import TupleCard from "@/components/common/tuple-card/TupleCard.tsx";
import TupleCardLine, { } from "@/components/common/tuple-card/TupleCardLine.tsx";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import { MODE_OF_PAYMENT } from "@/consts/methods.consts.ts";
import { modeofPaymentStatusColorSchema } from "@/consts/schema.consts";
import { MODE_OF_PAYMENT_TAGS } from "@/consts/tag.consts.ts";
import { dateFormatter, stringIsEmpty } from "@/utils/utils.ts";
import { useFrappeGetCall } from "frappe-react-hooks";
import _, { get } from "lodash";
import { useParams } from "react-router-dom";
import ModeofPaymentAccountListDataTable from "./components/ModeofPaymentAccountListDataTable";

const ViewModeofPaymentPage = () => {
    const { id } = useParams()

    const swrKey = useSwrKey(MODE_OF_PAYMENT_TAGS.VIEW, id)

    const { data, isLoading } = useFrappeGetCall(MODE_OF_PAYMENT.VIEW, { id }, id ? swrKey : null)
    const modeofPaymentData: any = _.get(data, "message", {} as any)

    return (
        <>
            <PageHeader
                enableBackButton
                title={stringIsEmpty(get(modeofPaymentData, "name"))}
                isLoading={isLoading}
                subtitle="Accounting"
            />

            <div className="grid grid-cols-2 gap-3">

                <TupleCard title="Mode of Payment Information" isLoading={isLoading}>
                    <TupleCardLine
                        title="Mode of Payment"
                        value={stringIsEmpty(get(modeofPaymentData, "name"))}
                    />

                    <TupleCardLine
                        title="Payment Type"
                        value={stringIsEmpty(get(modeofPaymentData, "type"))}
                    />

                    <TupleCardLine
                        type="badge"
                        colorSchema={modeofPaymentStatusColorSchema[get(modeofPaymentData, "enabled")]}
                        title="Status"
                        value={stringIsEmpty(get(modeofPaymentData, "enabled_status"))} />

                </TupleCard>

                <TupleCard title="Document Information" isLoading={isLoading}>
                    <TupleCardLine
                        title="Created On"
                        value={dateFormatter(get(modeofPaymentData, "creation"))}
                    />

                    <TupleCardLine
                        title="Modified On"
                        value={dateFormatter(get(modeofPaymentData, "modified"))}
                    />

                    <TupleCardLine
                        title="Owner"
                        value={stringIsEmpty(get(modeofPaymentData, "owner"))}
                    />

                    <TupleCardLine
                        title="Modified By"
                        value={stringIsEmpty(get(modeofPaymentData, "modified_by"))}
                    />

                </TupleCard>
            </div>

            <Panel title="Accounts">
                <ModeofPaymentAccountListDataTable accounts={get(modeofPaymentData, "accounts", [])} />
            </Panel>
        </>
    )
}

export default ViewModeofPaymentPage;


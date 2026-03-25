import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { useFrappeGetCall } from "frappe-react-hooks";
import TupleCard from "@/components/common/tuple-card/TupleCard";
import TupleCardLine from "@/components/common/tuple-card/TupleCardLine";
import { get } from "lodash";
import { useSwrKey } from "@/components/hooks/useSwrKey";
import FormTextArea from "@/components/common/form-components/FormTextArea";
import { useFormikX } from "@/components/hooks/useFormikX";
import * as Yup from "yup";
import { useEffect } from "react";
import _ from "lodash";
import { COMPANY } from "@/consts/methods.consts";
import { COMPANY_TAGS } from "@/consts/tag.consts";
import { stringIsEmpty } from "@/utils/utils";
import { useLocalStorage } from "@uidotdev/usehooks";

const ViewSystemPaymentModal = ({ disclosure, paymentRecordID }: any) => {
    const [storeValue] = useLocalStorage('organization_details', '')
    const baseUrl = get(storeValue, 'url', '')

    const swrKey = useSwrKey(COMPANY_TAGS.SYSTEM_PAYMENT_RECORD, [paymentRecordID])

    const { data: _data, isLoading } = useFrappeGetCall(COMPANY.GET_SYSTEM_PAYMENT_RECORD,
        { id: paymentRecordID }, swrKey)

    const data = get(_data, "message", {})

    const formikX = useFormikX({
        initialValues: {},
        validationSchema: Yup.object({}),
        onSubmit: () => { }
    })

    const formik = formikX.formik;

    useEffect(() => {
        if (!_.isEmpty(data)) {
            formik.setValues(data)
        }
    }, [JSON.stringify(data)])

    const moneyFormatter = (amount: any) => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "LKR",
        }).format(amount)
    }

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="rounded-lg max-w-2xl">
                <DialogHeader>
                    <DialogTitle>System Payment Record</DialogTitle>
                </DialogHeader>
                <div className="max-h-[70vh] overflow-y-auto space-y-6">
                    {isLoading ? (
                        <div className="flex items-center justify-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                        </div>
                    ) : (
                        <>
                            <div>
                                <div className="grid grid-cols-2 gap-4">
                                    <TupleCard>
                                        <TupleCardLine
                                            valuePosition="end"
                                            title="ID"
                                            value={get(formik.values, "name", "")}
                                        />
                                        <TupleCardLine
                                            valuePosition="end"
                                            title="Date"
                                            value={get(formik.values, "date")}
                                        />
                                    </TupleCard>
                                    <TupleCard>
                                        <TupleCardLine
                                            valuePosition="end"
                                            title="Amount"
                                            value={moneyFormatter(get(formik.values, "amount"))}
                                        />

                                        <TupleCardLine
                                            valuePosition="end"
                                            type="link"
                                            onLinkClick={() => { window.open(`${baseUrl}/files${get(formik.values, 'payment_attachment')}`, '_blank') }}
                                            title="Attachment"
                                            value={stringIsEmpty(get(formik.values, 'payment_attachment'))}
                                        />
                                    </TupleCard>
                                </div>

                                <FormTextArea
                                    isDisabled
                                    label="Description"
                                    className=" !opacity-90"
                                    height="h-20"
                                    name="description"
                                    formik={formik}
                                    value={get(formik.values, "description", "")}
                                />
                            </div>
                        </>
                    )}
                </div>
            </DialogContent>
        </Dialog >
    );
};

export default ViewSystemPaymentModal;
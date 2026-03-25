import FormInput from "@/components/common/form-components/FormInput";
import { UseDisclosureProps } from "@/components/hooks/useDisclosure";
import { UseDisclosureStateProps } from "@/components/hooks/useDisclosureState";
import { htmlSanitizer } from "@/components/libs/libs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CUSTOMER } from "@/consts/methods.consts";
import { CUSTOMER_TAGS } from "@/consts/tag.consts";
import { customeJsonParser } from "@/utils/utils";
import { useFormik } from "formik";
import { keyInvalidator, useFrappePostCall } from "frappe-react-hooks";
import { get } from "lodash";
import { LoaderIcon } from "lucide-react";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import * as Yup from "yup";

export const AddCreditLimitDialog = ({ disclosure }: { disclosure: UseDisclosureStateProps }) => {
    const { id } = useParams()
    const { call, loading } = useFrappePostCall(CUSTOMER.SET_CREDIT_LIMITS)
    const swrKey = CUSTOMER_TAGS.GET_CREDIT_LIMITS + id

    const formik = useFormik({
        initialValues: {},
        validationSchema: Yup.object({
            limit: Yup.number().required("Credit limit is required"),
        }),
        onSubmit: (values: any) => {
            toast.promise(call({
                id,
                limit: values.limit
            }), {
                loading: "Saving",
                error: (error: Error) => {
                    const serverMessages: any = get(error, '_server_messages', {})
                    const jsonParsedServerMessage = serverMessages ? JSON.parse(serverMessages) : {}
                    const message = customeJsonParser(jsonParsedServerMessage[0], '')
                    return htmlSanitizer(message?.message || error.message || "An error occurred");
                },
                success() {
                    disclosure.onClose();
                    formik.resetForm();
                    const statusKey = CUSTOMER_TAGS.GET_CREDIT_LIMIT_STATUS + id
                    keyInvalidator([swrKey, statusKey])
                    return "Customer credit limit updated";
                }
            });
        }
    })

    useEffect(() => {
        if (disclosure.isOpen == false) {
            formik.resetForm();
        }

        if (disclosure.isOpen == true && disclosure.state) {
            formik.setFieldValue('limit', disclosure.state)
        }
    }, [disclosure.isOpen, id, JSON.stringify(disclosure.state)])

    return (
        <Dialog open={disclosure.isOpen} onOpenChange={disclosure.setIsOpen}>
            <DialogContent className="w-[400px]">
                <DialogHeader>
                    <DialogTitle>Change company</DialogTitle>
                    <DialogDescription>
                        Enter customer credit limit and click save
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-2">
                    <FormInput formik={formik} type="number" name="limit" label="Credit Limit" />
                </div>
                <DialogFooter>
                    <Button disabled={loading} onClick={disclosure.onClose} variant={'destructive'} type="submit">Cancel</Button>
                    <Button variant={'default'} disabled={loading} onClick={formik.submitForm} className="flex gap-2" type="submit">
                        {loading && <LoaderIcon className="animate-spin" />}
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

    )
}
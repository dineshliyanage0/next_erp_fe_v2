import { Button } from "@/components/ui/button"
import { Popover, PopoverContent } from "@/components/ui/popover"
import { currencyFormatter } from "@/utils/utils"
import { PopoverTrigger } from "@radix-ui/react-popover"
import clsx from "clsx"
import { useFormik } from "formik"
import { get, isEmpty } from "lodash"
import { Plus } from "lucide-react"
import { useEffect, useState } from "react"
import FormInput from "../../form-components/FormInput"
import MessageBox from "../../message-box/MessageBox"

interface ExtendedDiscountProps {
    formik: any,
    docstatus: number,
    newForm?: boolean,
    onDocSave?: any
}

const DISCOUNT_KEYS: string[] = ["evaporation", "commission", "other"]

export const ExtendedDiscount = ({ formik, docstatus = 0, newForm = false, onDocSave }: ExtendedDiscountProps) => {
    const [show, setShow] = useState(false)

    const evaporationRef = useState<any>(null)
    const commissionRef = useState<any>(null)
    const otherRef = useState<any>(null)

    const incomingValues: any = formik?.values || {}
    const incomingDiscountAmount = get(incomingValues, 'discount_amount', 0)
    const discountBreakdown: any = incomingValues?.custom_discount_breakup || []
    const isDisabled = docstatus == 1 || docstatus == 2
    const showValue = isDisabled
    const isEmptyBreakup = isEmpty(discountBreakdown) && !newForm

    const innerFormik: any = useFormik({
        initialValues: {},
        onSubmit: (values) => { }
    })

    const calculateTotalDiscount = () => {
        let total = 0;

        for (const key of DISCOUNT_KEYS) {
            const value = parseFloat(innerFormik.values[key] || "0");
            total += isNaN(value) ? 0 : value;
        }

        return total;
    }

    const onSave = async () => {
        const totalDiscount = calculateTotalDiscount();
        formik.setFieldValue("discount_amount", totalDiscount);

        const evaporation = parseFloat(innerFormik.values.evaporation || "0");
        const commission = parseFloat(innerFormik.values.commission || "0");
        const other = parseFloat(innerFormik.values.other || "0");

        const discountBreakdown: any = [
            {
                type: "evaporation",
                amount: evaporation || 0
            },
            {
                type: "commission",
                amount: commission || 0
            },
            {
                type: "other",
                amount: other || 0
            },
        ]

        formik.setFieldValue("custom_discount_breakup", discountBreakdown)

        await setTimeout(() => {
            if (onDocSave) {
                onDocSave({ discount_amount: totalDiscount, custom_discount_breakup: discountBreakdown });
            }
        }, 300)

        setShow(false);
    }

    useEffect(() => {
        if (!isEmpty(discountBreakdown)) {
            discountBreakdown.forEach((i: any) => {
                if (i.type === "evaporation") {
                    innerFormik.setFieldValue("evaporation", i.amount);
                } else if (i.type === "commission") {
                    innerFormik.setFieldValue("commission", i.amount);
                } else if (i.type === "other") {
                    innerFormik.setFieldValue("other", i.amount);
                }
            })
        }
    }, [JSON.stringify(incomingValues), show])


    const handleSelect = (ref: any) => {
        if (ref.current) {
            ref.current.select();
        }
    }

    return (
        <div className="flex items-center gap-1">
            {!showValue && (
                <FormInput
                    type="number"
                    className="w-[140px] h-[30px] text-end !opacity-80"
                    label=""
                    isDisabled
                    name="discount_amount"
                    formik={formik}
                />
            )}

            <Popover open={show} onOpenChange={setShow}>
                <PopoverTrigger asChild>
                    {showValue ? (
                        <div className="float-end ml-auto">
                            <p className={`font-bold text-red-500 text-end cursor-pointer hover:text-red-500 transition-all`}>
                                {currencyFormatter(incomingDiscountAmount)}
                            </p>
                        </div>
                    ) : (
                        <Button className="w-[40px] p-1" variant={"outline"}>
                            <Plus size={16} />
                        </Button>
                    )}
                </PopoverTrigger>

                <PopoverContent side='bottom' align="center" className="w-80 p-3 anim-opacity">
                    <div className="flex flex-col gap-3">
                        <p className="text-[14px] font-semibold border-b pb-2">Discount Breakdown</p>

                        <div className={clsx(!isEmptyBreakup && "hidden")}>
                            <MessageBox type="message">
                                <p>Discount breakdown is not available</p>
                            </MessageBox>
                        </div>

                        <div className={clsx("flex items-center justify-between", isEmptyBreakup && "hidden")}>
                            <p className="text-[13px]">Evaporation Disc.</p>
                            <div className={clsx("flex justify-between border rounded-md items-center z-[4000]")}>
                                <FormInput
                                    type="number"
                                    className="w-[140px] h-[30px] text-end"
                                    label=""
                                    onFocus={() => handleSelect(evaporationRef)}
                                    ref={evaporationRef as any}
                                    isDisabled={isDisabled}
                                    name="evaporation"
                                    formik={innerFormik}
                                />
                            </div>
                        </div>

                        <div className={clsx("flex items-center justify-between", isEmptyBreakup && "hidden")}>
                            <p className="text-[13px]">Commission</p>
                            <div className={clsx("flex justify-between border rounded-md items-center z-[4000]")}>
                                <FormInput
                                    type="number"
                                    className="w-[140px] h-[30px] text-end"
                                    label=""
                                    onFocus={() => handleSelect(commissionRef)}
                                    ref={commissionRef as any}
                                    isDisabled={isDisabled}
                                    name="commission"
                                    formik={innerFormik}
                                />
                            </div>
                        </div>

                        <div className={clsx("flex items-center justify-between", isEmptyBreakup && "hidden")}>
                            <p className="text-[13px]">Other Disc.</p>
                            <div className={clsx("flex justify-between border rounded-md items-center z-[4000]")}>
                                <FormInput
                                    type="number"
                                    className="w-[140px] h-[30px] text-end"
                                    label=""
                                    onFocus={() => handleSelect(otherRef)}
                                    ref={otherRef as any}
                                    isDisabled={isDisabled}
                                    name="other"
                                    formik={innerFormik}
                                />
                            </div>
                        </div>

                        <div className="border-t"></div>

                        <div className="flex justify-between p-2 border rounded-md items-center bg-gray-100 mt-1">
                            <div className="flex flex-col">
                                <p className="text-[12px] line-clamp-1 font-semibold">Total Discount</p>
                            </div>
                            <p className="text-[12px] font-semibold text-red-600">
                                {showValue ? currencyFormatter(incomingDiscountAmount) : currencyFormatter(calculateTotalDiscount())}
                            </p>
                        </div>
                    </div>

                    <div className='w-full flex justify-end mt-3'>
                        <div className='flex items-center gap-2'>
                            <Button
                                colorSchema='red'
                                className='h-7'
                                onClick={() => setShow(false)}
                                variant={"destructive"}
                                size={"sm"}>
                                Cancel
                            </Button>

                            <Button
                                onClick={onSave}
                                colorSchema='green'
                                className='h-7'
                                disabled={isDisabled}
                                variant={"secondary"}
                                size={"sm"}>
                                Save
                            </Button>
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    )
}
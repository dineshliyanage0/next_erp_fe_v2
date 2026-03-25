import { useRef, useEffect } from "react";
import ApplyOnItemCodeTable from "./apply-on-itemcode-table/ApplyOnItemCodeTable";
import ApplyOnItemGroupTable from "./apply-on-itemgroup-table/ApplyOnItemGroupTable";
import { get } from "lodash";

const ApplyOnTableComponent = ({ formik }: any) => {
    const apply_on = get(formik.values, "apply_on", "");
    const prevApplyOnRef = useRef(apply_on);

    useEffect(() => {
        if (apply_on) {
            formik.setFieldValue("items", []);
            formik.setFieldValue("item_groups", []);

            prevApplyOnRef.current = apply_on;
        }
    }, [apply_on]);


    if (apply_on === 'Item Code') {
        return <ApplyOnItemCodeTable formik={formik} />;
    }

    if (apply_on === 'Item Group') {
        return <ApplyOnItemGroupTable formik={formik} />;
    }

    return <></>;
};

export default ApplyOnTableComponent;
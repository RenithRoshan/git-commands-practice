import React, { useEffect, useState } from 'react';
import DatePicker from "react-datepicker";

const FormField = ({ label, id, optional, children }) => (
  <div className="mb-0">
    <div className="flex flex-row justify-start items-center font-normal">
      <label className="block mb-2 text-sm" htmlFor={id}>
        {label}
      </label>
      {optional && (
        <label className="block mb-1 pl-1 text-xs" htmlFor={id}>
          (Optional)
        </label>
      )}
    </div>
    {children}
  </div>
);

const convertDate = (originalDate) => {
  const date = new Date(originalDate);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const convertDateFromInt = (originalDate) => {
  const date = originalDate>0?new Date(originalDate):new Date();

  return date;
}

const convertMonth = (originalDate) => {
  const date = new Date(originalDate);

  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${month}`;
};

const convertYear = (originalDate) => {
  const date = new Date(originalDate);
  const year = date.getFullYear();
  return `${year}`;
};

const DobGender = ({ data, handleChange }) => {

  // const dobDate = convertDateFromInt(data.birthDate,);
  // const dobMonth = convertMonth(data.birthDate);  
  // const dobYear = convertYear(data.birthDate);

  // const currentDate = new Date();

  // const [myMonth, setMyMonth] = useState(dobDate);
  // const [myYear, setMyYear] = useState(dobDate);
  // const [myDay, setMyDay] = useState(currentDate);


  // useEffect(() => {
  //   if(myYear != null && myMonth != null){
  //     setMyDay(new Date(myYear.getFullYear(), myMonth.getMonth(), 1));
  //   }
  //   if(myYear == null && myMonth != null){
  //     setMyDay(new Date(1000, myMonth.getMonth(), 1));
  //   }
  //   if(myYear != null && myMonth == null){
  //     setMyDay(new Date(myYear.getFullYear(), 1, 1));
  //   }
  // }, [myMonth, myYear, setMyDay]);

  return (
    <div className="mx-auto mb-8 ">
        {/* Gender Field */}
        <FormField label="Gender" id="gender" optional>
          <select
            className="block w-full h-10 font-normal border border-gray-200  rounded-md px-2 leading-tight focus:outline-none focus:bg-white"
            name="gender"
            value={data.gender}
            onChange={handleChange}
          >
            <option value="">None</option>
            <option value="M">Male</option>
            <option value="F">Female</option>
            <option value="O">Other</option>
          </select>
        </FormField> 
    </div>
  );
};

export default DobGender;
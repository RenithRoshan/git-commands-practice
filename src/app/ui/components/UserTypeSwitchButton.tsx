import { UserType } from "@/enums/UserType";

type Option = {
  key: UserType;
  label: string;
};

type Props = {
  selected: UserType;
  setSelected: (val: UserType) => void;
  options: Option[];
};

export function UserTypeSwitch({ selected, setSelected, options }: Props) {
  return (
    <div className="flex bg-white backdrop-blur rounded-md p-1">
      {options.map((opt) => {
        const isActive = selected === opt.key;

        return (
          <button
            key={opt.key}
            onClick={() => setSelected(opt.key)}
            className={`
              px-4 py-2 text-sm text-black font-medium rounded-md transition-all duration-300 btn-border-remove
              ${
                isActive
                  ? "bg-primary text-white shadow"
                  : "hover:bg-primary-bgsubtle"
              }
            `}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
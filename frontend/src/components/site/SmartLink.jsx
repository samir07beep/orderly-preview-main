import { Link } from "react-router-dom";
import { isExternal } from "@/lib/links";

export const SmartLink = ({ href, children, ...rest }) =>
  isExternal(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  ) : (
    <Link to={href} {...rest}>
      {children}
    </Link>
  );

"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { overtypen } from "../overtypen";

/* ── Leennormen 2027 ───────────────────────────────────────────
   Financieringslastpercentages uit de Wijzigingsregeling hypothecair
   krediet 2027 (Staatscourant 2026, 38415), in promille.
   Rij = toetsinkomen vanaf € 31.000 in stappen van € 1.000,
   kolom = rentekolom (t/m 1,5%, daarna per 0,5%).
   b1 = rente aftrekbaar (box 1), b3 = niet aftrekbaar (box 3),
   "aow" = AOW-leeftijd bereikt. */
const T = {"b1":[[168,178,188,198,207,215,223,229,236,241,246,250],[174,186,197,207,216,225,234,241,248,254,259,264],[178,190,201,211,221,231,241,250,258,264,270,276],[180,190,201,211,221,231,241,250,259,268,278,286],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,190,201,211,221,231,241,250,259,268,278,287],[180,191,201,211,221,231,241,250,259,268,278,287],[181,191,201,211,221,231,241,250,259,268,278,287],[181,191,202,211,221,231,241,250,259,268,278,287],[181,192,202,212,221,231,241,250,259,268,278,287],[182,192,202,212,222,231,241,250,259,268,278,287],[182,193,203,213,222,232,241,250,259,268,278,287],[184,194,204,214,224,233,242,251,260,269,278,287],[185,196,206,216,226,235,244,253,262,271,279,287],[187,197,208,218,228,237,246,255,263,272,281,289],[188,199,210,220,230,239,248,257,265,274,282,290],[190,201,211,222,232,241,250,259,267,275,284,292],[192,203,213,224,234,243,252,261,269,277,286,294],[193,204,215,226,236,245,255,263,272,280,287,296],[195,206,217,228,238,248,257,266,274,282,289,297],[197,208,219,229,240,250,259,268,276,284,292,299],[198,209,220,231,242,251,261,270,279,287,294,301],[199,211,222,233,243,253,263,272,281,289,296,303],[201,212,223,235,245,255,265,274,283,291,299,306],[202,213,225,236,246,257,266,276,284,292,300,307],[203,215,226,237,248,258,268,277,286,294,302,309],[204,215,227,238,249,259,269,278,287,295,303,311],[204,216,228,239,249,260,270,279,288,296,304,312],[205,217,228,239,250,260,270,280,289,297,305,312],[205,217,228,240,250,261,271,280,289,298,306,313],[206,217,229,240,251,261,271,280,290,298,306,313],[206,217,229,240,251,261,271,281,290,298,306,314],[206,218,229,240,251,262,272,281,290,299,307,314],[207,218,230,241,252,262,272,281,290,299,307,315],[208,219,230,241,252,262,272,282,291,299,307,315],[208,219,230,241,252,263,273,282,291,300,308,315],[209,220,231,242,252,263,273,282,291,300,308,316],[209,220,231,242,253,263,273,283,292,300,308,316],[210,221,231,242,253,264,274,283,292,301,309,316],[211,221,232,243,253,264,274,283,292,301,309,316],[211,222,233,243,254,264,274,284,293,301,309,317],[212,223,233,243,254,264,274,284,293,301,310,317],[213,223,234,244,254,265,275,284,293,302,310,317],[213,224,235,245,255,265,275,284,294,302,310,318],[214,225,235,245,255,265,275,285,294,302,310,318],[214,225,236,246,256,266,276,285,294,303,311,318],[215,226,236,247,256,266,276,285,294,303,311,319],[215,226,237,247,257,267,276,286,295,303,311,319],[216,227,238,248,258,267,276,286,295,303,312,319],[216,227,238,248,258,268,277,286,295,304,312,319],[217,228,239,249,259,268,277,286,295,304,312,320],[217,228,239,250,259,269,278,287,295,304,312,320],[218,229,240,250,260,269,278,287,296,304,312,320],[218,229,240,251,261,270,279,288,296,305,313,320],[219,230,241,251,261,271,280,288,297,305,313,320],[219,230,241,251,262,271,280,289,297,305,313,321],[220,231,242,252,262,272,281,289,297,305,313,321],[220,231,242,252,262,272,281,290,298,306,314,321],[220,232,243,253,263,273,282,290,298,306,314,322],[221,232,243,253,263,273,282,291,299,307,314,322],[221,233,243,254,264,274,283,291,300,307,315,322],[222,233,244,254,264,274,283,292,300,308,315,322],[222,233,244,255,265,275,284,293,301,308,316,323],[223,234,245,255,265,275,284,293,301,309,316,323],[223,234,245,256,266,276,285,294,302,309,317,323],[223,235,246,256,266,276,285,294,302,310,317,324],[223,235,246,257,267,277,286,294,303,310,318,324],[223,235,247,257,267,277,286,295,303,311,318,325],[223,236,247,258,268,277,287,295,303,311,319,325],[224,236,247,258,268,278,287,296,304,312,319,326],[225,236,248,258,269,278,288,296,304,312,320,326]],"b1aow":[[196,199,202,205,207,210,212,214,217,218,220,222],[209,213,214,219,222,225,228,230,233,235,237,239],[214,221,227,232,235,238,241,244,246,249,251,252],[218,225,231,237,242,247,251,254,257,260,263,265],[221,229,236,242,248,253,257,261,264,267,270,273],[224,233,241,247,253,259,264,268,271,275,278,280],[226,236,244,252,258,264,269,274,278,281,284,287],[227,238,247,255,262,268,274,279,283,287,290,293],[228,239,249,258,265,272,278,283,288,292,296,299],[229,240,250,260,268,275,282,287,292,297,301,304],[230,241,251,261,270,278,285,291,296,301,305,309],[231,241,252,262,271,280,287,294,299,304,309,313],[231,242,253,263,272,281,289,296,302,308,312,316],[232,243,253,263,273,282,290,298,305,311,316,320],[233,244,254,264,274,283,291,299,307,313,318,323],[233,245,255,265,275,284,292,300,308,315,321,326],[234,245,256,266,276,285,294,302,309,316,323,328],[234,246,257,267,277,286,295,303,310,317,324,330],[235,246,257,268,278,287,296,304,311,318,325,331],[236,247,259,269,279,289,298,306,313,321,327,333],[238,250,261,271,282,291,300,309,316,324,330,337],[242,252,264,274,285,295,304,312,320,328,334,341],[245,256,267,278,288,298,308,316,324,331,338,345],[249,260,270,281,291,302,311,320,328,336,343,349],[252,263,274,284,295,305,315,324,332,340,347,354],[255,267,278,288,299,309,319,328,336,345,352,358],[258,271,281,292,302,313,323,332,340,348,356,363],[259,274,285,296,306,316,326,335,344,352,360,367],[261,276,289,299,310,319,330,339,348,356,364,371],[262,277,291,303,314,323,333,343,352,360,368,375],[264,279,294,306,317,327,336,346,355,364,372,379],[265,281,296,309,320,331,340,350,359,367,375,383],[266,282,297,312,324,334,344,353,362,371,379,386],[267,284,299,314,327,337,347,356,365,374,382,390],[267,285,301,315,329,341,350,360,369,377,386,393],[267,286,302,317,331,344,353,363,371,380,389,397],[267,286,303,319,333,346,357,366,375,383,392,400],[268,286,304,320,335,348,360,369,378,386,395,403],[268,286,305,321,336,350,362,372,381,389,397,406],[268,286,305,322,337,352,365,375,384,393,400,408],[268,286,305,323,339,353,367,378,387,396,403,411],[269,287,305,323,340,354,368,380,390,398,406,413],[269,287,305,323,341,356,369,382,392,401,409,416],[269,287,305,323,341,356,370,383,395,403,412,419],[269,287,305,323,341,356,371,384,397,406,414,422],[270,288,305,323,341,356,371,384,397,408,416,424],[270,288,305,323,341,356,371,384,397,409,419,426],[271,288,306,323,341,356,371,384,397,409,420,429],[272,288,306,323,341,356,371,384,397,409,420,431],[273,289,306,324,341,356,371,384,397,409,420,432],[275,290,307,324,341,356,371,384,397,409,420,432],[276,291,307,325,342,356,371,384,397,409,420,432],[277,292,308,325,342,356,371,384,397,409,420,432],[278,293,308,325,342,356,371,384,397,409,420,432],[279,294,309,325,342,356,371,384,397,409,420,432],[280,295,310,325,342,356,371,384,397,409,420,432],[281,296,311,326,342,356,371,384,397,409,420,432],[282,297,312,326,342,356,371,384,397,409,420,432],[282,298,312,327,342,356,371,384,397,409,420,432],[283,298,313,327,342,356,371,384,397,409,420,432],[283,298,313,328,342,356,371,384,397,409,420,432],[283,299,314,328,342,356,371,384,397,409,420,432],[284,299,314,328,342,356,371,384,397,409,420,432],[284,299,314,329,343,356,371,384,397,409,420,432],[285,300,315,329,343,356,371,384,397,409,420,432],[285,300,315,330,343,357,371,384,397,409,420,432],[286,301,315,330,344,357,371,384,397,409,420,432],[286,301,316,330,344,358,371,384,397,409,420,432],[287,301,316,331,345,358,371,384,397,409,420,432],[287,302,317,331,345,358,371,384,397,409,420,432],[288,302,317,331,345,359,372,384,397,409,420,432],[288,303,317,332,346,359,372,384,397,409,420,432],[289,303,318,332,346,360,372,384,397,409,420,432],[289,304,318,333,347,360,373,385,397,409,420,432],[290,304,319,333,347,360,373,385,397,409,420,432],[290,305,319,333,347,361,373,386,397,409,420,432],[291,305,320,334,348,361,374,386,397,409,420,432],[291,306,320,334,348,361,374,386,398,409,420,432],[292,306,321,335,348,362,375,387,398,409,420,432],[292,307,321,335,349,362,375,387,399,409,420,432]],"b3":[[152,154,157,159,161,163,165,167,169,170,172,173],[157,159,162,164,166,168,170,172,174,175,177,178],[160,163,165,168,170,172,174,176,178,179,181,182],[163,166,168,171,173,175,177,179,181,183,184,186],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,174,177,179,181,182,184,186,187],[164,167,170,172,175,177,179,181,183,184,186,187],[165,168,170,173,175,177,179,181,183,185,186,188],[165,168,170,173,175,177,179,181,183,185,186,188],[165,168,171,173,175,178,180,182,183,185,187,188],[165,168,171,173,176,178,180,182,184,185,187,188],[166,169,171,174,176,178,180,182,184,186,187,189],[166,169,172,174,176,179,181,183,184,186,188,189],[166,169,172,174,177,179,181,183,185,186,188,190],[167,170,172,175,177,179,181,183,185,187,188,190],[167,170,173,175,178,180,182,184,186,187,189,190],[168,171,173,176,178,180,182,184,186,188,189,191],[168,171,174,176,179,181,183,185,187,188,190,191],[169,172,175,177,180,182,184,186,188,190,191,193],[170,174,176,179,181,184,186,188,189,191,193,194],[172,175,178,181,183,185,187,189,191,193,195,196],[173,176,179,182,184,187,189,191,193,195,196,198],[175,178,181,184,186,188,190,193,194,196,198,199],[176,179,182,185,188,190,192,194,196,198,200,201],[178,181,184,187,189,192,194,196,198,200,201,203],[179,183,185,188,191,193,196,198,200,202,203,205],[181,184,187,190,193,195,197,199,201,203,205,206],[182,186,189,191,194,197,199,201,203,205,207,208],[184,187,190,193,195,198,200,203,205,206,208,210],[185,188,191,194,197,199,202,204,206,208,210,211],[186,190,193,196,198,201,203,206,208,209,211,213],[187,191,194,197,200,202,205,207,209,211,213,214],[188,192,195,198,201,203,206,208,210,212,214,216],[189,193,196,199,202,204,207,209,211,213,215,217],[190,194,197,200,203,205,208,210,212,214,216,218],[191,195,198,201,204,206,209,211,213,215,217,219],[192,195,199,202,205,207,210,212,214,216,218,220],[193,196,199,203,205,208,210,213,215,217,219,221],[193,197,200,203,206,209,211,213,216,218,220,221],[194,198,201,204,207,209,212,214,216,219,220,222],[195,198,201,205,208,210,213,215,217,219,221,223],[195,199,202,205,208,211,213,216,218,220,222,224],[196,200,203,206,209,212,214,216,219,221,223,224],[197,200,203,207,210,212,215,217,219,221,223,225],[197,201,204,207,210,213,215,218,220,222,224,226],[198,201,205,208,211,214,216,219,221,223,225,227],[198,202,205,208,211,214,217,219,221,223,225,227],[199,203,206,209,212,215,217,220,222,224,226,228],[199,203,207,210,213,215,218,220,223,225,227,228],[200,204,207,210,213,216,219,221,223,225,227,229],[201,204,208,211,214,217,219,222,224,226,228,230],[201,205,208,211,214,217,220,222,224,227,229,230],[202,205,209,212,215,218,220,223,225,227,229,231],[202,206,209,212,215,218,221,223,226,228,230,232],[203,206,210,213,216,219,221,224,226,228,230,232],[203,207,210,213,216,219,222,224,227,229,231,233],[204,207,211,214,217,220,222,225,227,229,231,233],[204,208,211,214,217,220,223,225,228,230,232,234],[205,208,212,215,218,221,223,226,228,230,232,234],[205,209,212,215,218,221,224,226,228,230,232,234],[205,209,212,216,219,221,224,226,228,230,232,234],[206,209,213,216,219,221,224,226,228,230,232,234],[206,210,213,216,219,221,224,226,228,230,232,234],[206,210,213,216,219,221,224,226,228,230,232,234],[207,210,213,216,219,221,224,226,228,230,232,234],[207,210,213,216,219,222,224,226,229,230,233,234],[207,210,213,217,219,222,224,226,229,231,233,235],[208,211,214,217,220,223,225,227,230,231,234,235],[208,212,215,217,221,223,225,228,230,232,234,236],[209,212,216,218,222,224,226,229,231,233,235,237],[209,213,216,219,222,225,227,230,232,234,236,237],[210,213,217,220,223,226,228,230,232,234,236,238],[210,214,217,221,223,226,229,231,233,235,237,239],[210,214,217,221,224,227,229,232,233,236,238,239],[211,214,218,221,224,227,230,232,234,237,238,240],[211,215,218,221,225,228,230,233,235,237,239,241],[211,215,218,222,225,228,231,233,236,238,240,242]],"b3aow":[[195,198,201,204,207,209,212,214,216,218,220,221],[202,206,209,212,215,217,220,222,224,226,228,230],[206,209,213,216,219,221,224,226,228,230,232,234],[208,212,215,218,221,224,227,229,231,233,235,237],[210,214,217,220,223,226,228,231,233,235,237,239],[211,215,218,221,224,227,230,232,235,237,239,240],[212,216,219,223,226,228,231,233,236,238,240,242],[213,217,221,224,227,230,232,235,237,239,241,243],[214,218,221,224,227,230,233,235,238,240,242,244],[215,219,222,225,228,231,234,236,239,241,243,245],[216,219,223,226,229,232,234,237,239,241,243,245],[216,220,223,227,230,233,235,238,240,242,244,246],[217,220,224,227,230,233,236,238,241,243,245,247],[217,221,224,228,231,234,236,239,241,243,245,247],[218,221,225,228,231,234,237,239,242,244,246,248],[218,222,225,229,232,235,237,240,242,244,246,248],[219,223,226,229,232,235,238,241,243,245,247,249],[220,224,227,230,233,236,239,242,244,246,248,250],[221,225,228,232,235,238,240,243,245,247,250,252],[222,227,230,234,237,240,242,245,247,250,252,254],[225,229,233,236,239,242,245,248,250,252,255,257],[228,232,236,240,243,246,249,251,254,256,258,260],[231,235,239,242,245,249,251,254,257,259,261,263],[232,236,240,244,247,250,253,256,258,261,263,265],[234,238,242,246,249,252,255,258,260,262,265,267],[235,240,243,247,251,254,257,259,262,264,267,269],[237,241,245,249,252,255,258,261,264,266,268,270],[238,242,246,250,254,257,260,263,265,268,270,272],[239,243,247,251,255,258,261,264,266,269,271,273],[240,244,248,252,255,259,262,264,267,270,272,274],[240,244,248,252,255,259,262,265,267,270,272,274],[240,244,248,252,256,259,262,265,268,270,272,274],[240,245,249,252,256,259,262,265,268,270,273,275],[240,245,249,252,256,259,262,265,268,270,273,275],[240,245,249,253,256,259,262,266,268,271,273,275],[241,245,249,253,257,260,263,266,269,271,273,276],[241,246,250,254,257,260,263,267,269,272,274,276],[242,246,250,254,258,261,264,267,270,272,275,277],[242,246,251,255,258,261,264,267,270,273,275,277],[243,247,251,255,259,262,265,268,270,273,276,278],[243,247,251,256,259,262,265,268,271,274,276,278],[244,248,252,256,260,263,266,269,272,274,277,279],[245,249,253,257,261,264,267,270,273,275,278,280],[246,250,254,258,262,265,268,271,274,277,279,281],[247,252,256,260,263,267,270,273,276,278,281,283],[248,253,257,261,265,268,271,274,277,280,282,284],[250,254,258,262,266,269,273,276,279,281,284,286],[251,255,260,264,267,271,274,277,280,282,285,287],[252,257,261,265,269,272,275,278,281,284,286,289],[253,258,262,266,270,273,277,280,283,285,288,290],[255,259,263,268,271,275,278,281,284,287,289,291],[256,260,265,269,273,276,279,282,285,288,291,293],[257,261,266,270,274,277,281,284,287,289,292,294],[258,263,267,271,275,279,282,285,288,291,293,296],[259,264,268,272,276,280,283,286,289,292,294,297],[260,265,269,273,277,281,284,287,290,293,296,298],[261,266,270,274,278,282,285,288,291,294,297,299],[262,267,271,275,279,283,286,289,292,295,298,300],[263,267,272,276,280,284,287,290,293,296,299,301],[264,268,273,277,281,285,288,291,294,297,300,302],[264,269,274,278,282,285,289,292,295,298,300,303],[265,270,274,278,282,286,290,293,296,299,301,304],[266,270,275,279,283,287,290,293,296,299,302,304],[266,271,275,280,283,287,290,294,297,300,302,305],[267,271,276,280,284,288,291,295,298,300,303,305],[267,272,276,281,285,288,292,295,298,301,304,306],[268,272,277,281,285,289,292,296,299,302,304,307],[268,273,277,282,286,289,293,296,299,302,305,307],[269,274,278,282,286,290,293,297,300,303,305,308],[269,274,279,283,287,291,294,297,301,303,306,308],[270,275,279,283,287,291,295,298,301,304,307,309],[270,275,280,284,288,292,295,298,301,304,307,310],[271,276,280,284,288,292,296,299,302,305,308,310],[271,276,281,285,289,293,296,299,302,306,308,311],[272,277,281,285,289,293,297,300,303,306,309,311],[272,277,282,286,290,293,297,300,303,306,309,312],[273,277,282,286,290,294,298,301,304,307,310,312],[273,278,282,287,291,294,298,301,304,307,310,313],[273,278,283,287,291,295,299,302,305,308,311,313],[274,279,283,288,292,295,299,302,305,308,311,314]]};

/* NHG-grens 2027 en de ruimte voor verduurzaming daarboven */
const NHG_GRENS = 500000;
const NHG_EXTRA_VERDUURZAMING = 30000;

/* Energielabel: [vast extra bedrag, maximum voor verduurzamingskosten] */
const LABEL = { geen: [0, 10000], EFG: [0, 20000], CD: [5000, 15000], AB: [10000, 10000], A12: [20000, 10000], A3: [25000, 0], A4: [30000, 0], A4g: [40000, 0] };
/* Weging studieschuld per rentekolom bij aftrekbare rente */
const BRUT = [1.05, 1.05, 1.1, 1.15, 1.2, 1.2, 1.25, 1.3, 1.3, 1.35, 1.4, 1.4];

const kolom = (r) => { const m = Math.round(r * 1000); return m <= 1500 ? 0 : Math.min(11, Math.ceil((m - 1500) / 500)); };
const pctUit = (tab, ink, k) => { const t = T[tab]; return t[Math.max(0, Math.min(t.length - 1, Math.floor((ink - 31000) / 1000)))][k] / 1000; };
const factor = (r, j) => { const n = j * 12, i = r / 1200; return i ? (1 - Math.pow(1 + i, -n)) / i : n; };

function situatie(ps, o) {
  const toetsrente = o.vast === "kort" ? Math.max(5, o.rente) : o.rente, k = kolom(toetsrente), f = factor(toetsrente, o.jaren);
  const ink = Math.max(0, ps.reduce((s, p) => s + p.ink, 0) + 12 * (o.alio - o.alib));
  // Verschillende AOW-status: tabel van de persoon met het hoogste toetsinkomen
  const hoog = Math.max(...ps.map((p) => p.ink)), aow = ps.filter((p) => p.ink === hoog).every((p) => p.aow) ? "aow" : "";
  const p1 = pctUit("b1" + aow, ink, k), p3 = pctUit("b3" + aow, ink, k), p = o.aftrek === "nee" ? p3 : p1;
  const last = (ink * p) / 12, brut = o.aftrek === "nee" ? 1 : BRUT[k], studie = o.studie * brut, krediet = o.limiet * 0.02;
  const ruimte = last - o.lening - studie - krediet, vol = Math.max(0, ruimte) * f;
  let basis = vol;
  if (o.aftrek === "deels") { const w = p1 / p3; basis = vol >= o.box3 * w ? vol - o.box3 * (w - 1) : vol / w; }
  const kan = basis > 0, alleen = kan && ps.length === 1 && ink > 31000 ? 18000 : 0;
  const lab = kan ? LABEL[o.label][0] : 0, maat = kan ? Math.min(o.maat, LABEL[o.label][1]) : 0;
  return { toetsrente, k, f, ink, aow: !!aow, p, last, brut, studie, krediet, ruimte, vol, basis, alleen, lab, maat, totaal: basis + alleen + lab + maat };
}

function bereken(o) {
  const ps = o.personen, nu = situatie(ps.map((p) => ({ ink: p.ink, aow: p.aow === "ja" })), o);
  let s = nu, later = null;
  if (ps.some((p) => p.aow === "10")) {
    later = situatie(ps.map((p) => (p.aow === "10" ? { ink: p.pens, aow: true } : { ink: p.ink, aow: p.aow === "ja" })), o);
    if (later.totaal < nu.totaal) s = later;
  }
  const opInkomen = Math.floor(s.totaal + 1e-6), opWaarde = o.waarde ? Math.floor(o.waarde + Math.min(s.maat, o.waarde * 0.06)) : null;
  const max = opWaarde === null ? opInkomen : Math.min(opInkomen, opWaarde);
  const nhg = o.waarde > NHG_GRENS ? null : Math.min(max, NHG_GRENS + Math.min(s.maat, NHG_EXTRA_VERDUURZAMING));
  return { s, nu, later, opInkomen, opWaarde, max, nhg };
}

/* Bedragen in Nederlandse notatie: 60.000 of 1.250,50 */
const geld = (v) => {
  const t = String(v).replace(/[€\s]/g, "").replace(/,-$/, "");
  if (!t) return 0;
  return /^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(t) ? +t.replace(/\./g, "").replace(",", ".") : NaN;
};
const eur = (n) => "€ " + Math.round(n).toLocaleString("nl-NL");
const proc = (n, d = 1) => n.toLocaleString("nl-NL", { minimumFractionDigits: d, maximumFractionDigits: 3 }) + "%";

/* ── UI-bouwstenen in de stijl van de site ─────────────────── */
const lbl = { display: "block", fontSize: 12, fontWeight: 500, color: "var(--text-sec)", marginBottom: 5 };
const veld = { width: "100%", height: 42, padding: "0 12px", border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)", fontSize: 14, color: "var(--text)", background: "#fff", outline: "none", fontFamily: "inherit" };

function Veld({ label, hint, children }) {
  return (
    <div style={{ flex: "1 1 200px", marginBottom: 12 }}>
      <label style={lbl}>{label}</label>
      {children}
      {hint && <div style={{ fontSize: 11, color: "var(--text-ter)", marginTop: 4 }}>{hint}</div>}
    </div>
  );
}

function Bedrag({ label, hint, value, onChange, fout }) {
  return (
    <Veld label={label} hint={hint}>
      <div style={{ display: "flex", border: `1.5px solid ${fout ? "var(--danger)" : "var(--border)"}`, borderRadius: "var(--radius-sm)", overflow: "hidden", background: "#fff" }}>
        <span style={{ padding: "0 11px", fontSize: 13, color: "var(--text-ter)", fontWeight: 500, background: "var(--surface-alt)", borderRight: "1px solid var(--border-light)", lineHeight: "42px" }}>€</span>
        <input type="text" {...overtypen} inputMode="decimal" value={value} placeholder="0" aria-invalid={fout || undefined}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => { const v = geld(value); if (value.trim() && v >= 0) onChange(v.toLocaleString("nl-NL", { maximumFractionDigits: 2 })); }}
          style={{ flex: 1, padding: "0 12px", height: 42, border: "none", outline: "none", fontSize: 14, color: "var(--text)", background: "transparent", fontFamily: "inherit" }} />
      </div>
    </Veld>
  );
}

function Keuze({ label, hint, value, onChange, opties }) {
  return (
    <Veld label={label} hint={hint}>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={veld}>
        {opties.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </Veld>
  );
}

function Groep({ titel, children }) {
  return (
    <div style={{ padding: 20, borderRadius: "var(--radius)", background: "var(--surface)", boxShadow: "var(--shadow-sm)", marginBottom: 12 }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 14 }}>{titel}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0 12px" }}>{children}</div>
    </div>
  );
}

const AOW = [["nee", "Nee"], ["10", "Binnen 10 jaar"], ["ja", "Ja"]];
const LABELS = [["geen", "Geen geldig label"], ["EFG", "E, F of G"], ["CD", "C of D"], ["AB", "A of B"], ["A12", "A+ of A++"], ["A3", "A+++"], ["A4", "A++++"], ["A4g", "A++++ met garantie"]];

/* Kleine grafiek: maximum op inkomen bij rentes van 1 tot 7% */
function RenteGrafiek({ o, onRente }) {
  const W = 640, H = 200;
  const data = useMemo(() => {
    const seg = [];
    for (let k = 0; k < 12; k++) {
      const a = k ? 1.501 + (k - 1) * 0.5 : 1, b = k < 11 ? 1.5 + k * 0.5 : 7, ps = [];
      for (let i = 0; i <= 4; i++) { const x = a + ((b - a) * i) / 4; ps.push([x, bereken({ ...o, rente: x }).opInkomen]); }
      seg.push(ps);
    }
    return seg;
  }, [o]);
  const nu = bereken(o).opInkomen, rx = Math.min(7, Math.max(1, o.rente));
  const alle = data.flat().map((p) => p[1]).concat(nu);
  let hi = Math.max(...alle), lo = Math.min(...alle);
  if (hi - lo < 1000) { hi += 1000; lo = Math.max(0, lo - 1000); }
  const X = (r) => 8 + ((r - 1) / 6) * (W - 16), Y = (v) => 28 + ((hi - v) / (hi - lo)) * (H - 70);
  const x = X(rx), y = Y(nu), rechts = x > W * 0.6;
  return (
    <div style={{ marginTop: 20 }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>Maximum bij andere rentes</div>
      <div style={{ fontSize: 12, color: "var(--text-sec)", margin: "2px 0 8px" }}>Schuif om de rente te veranderen. De norm verspringt per halve procent.</div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="Maximale hypotheek bij rentes van 1 tot 7 procent">
        <line x1="8" x2={W - 8} y1={H - 34} y2={H - 34} stroke="var(--border)" />
        {[1, 2, 3, 4, 5, 6, 7].map((r) => (
          <text key={r} x={X(r)} y={H - 14} fontSize="12" fill="var(--text-ter)" textAnchor={r === 1 ? "start" : r === 7 ? "end" : "middle"}>{r}%</text>
        ))}
        {data.map((p, i) => <polyline key={i} fill="none" stroke="var(--primary)" strokeWidth="2.5" points={p.map(([a, b]) => X(a) + "," + Y(b)).join(" ")} />)}
        <line x1={x} x2={x} y1="16" y2={H - 34} stroke="var(--text)" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx={x} cy={y} r="6" fill="var(--text)" />
        <text x={x + (rechts ? -6 : 6)} y="12" fontSize="12" fontWeight="600" fill="var(--text)" textAnchor={rechts ? "end" : "start"}>{proc(o.rente, 2)} geeft {eur(nu)}</text>
      </svg>
      <input type="range" min="1" max="7" step="0.05" value={rx} aria-label="Hypotheekrente"
        onChange={(e) => onRente((+e.target.value).toFixed(2).replace(".", ","))}
        style={{ width: "100%", accentColor: "var(--primary)" }} />
    </div>
  );
}

export default function MaximaleHypotheek() {
  const [v, setV] = useState({
    partner: "0", aow1: "nee", ink1: "60.000", pens1: "0", aow2: "nee", ink2: "0", pens2: "0",
    rente: "4,25", vast: "lang", aftrek: "ja", box3: "0", jaren: "30",
    waarde: "", label: "geen", maat: "0",
    lening: "0", studie: "0", limiet: "0", alib: "0", alio: "0",
  });
  const zet = (k) => (x) => setV((o) => ({ ...o, [k]: x }));
  const metPartner = v.partner === "1";

  const { o, fout } = useMemo(() => {
    const o = {}, fout = new Set();
    const zicht = { ink2: metPartner, pens1: v.aow1 === "10", pens2: metPartner && v.aow2 === "10", box3: v.aftrek === "deels" };
    for (const k of ["ink1", "pens1", "ink2", "pens2", "box3", "waarde", "maat", "lening", "studie", "limiet", "alib", "alio"]) {
      const zichtbaar = zicht[k] !== false;
      o[k] = zichtbaar ? geld(v[k]) : 0;
      if (!(o[k] >= 0)) fout.add(k);
    }
    o.rente = +v.rente.trim().replace("%", "").replace(",", ".");
    if (v.rente.trim() === "" || !(o.rente >= 0 && o.rente <= 15)) fout.add("rente");
    o.jaren = +v.jaren;
    if (!(Number.isInteger(o.jaren) && o.jaren >= 1 && o.jaren <= 30)) fout.add("jaren");
    o.vast = v.vast; o.aftrek = v.aftrek; o.label = v.label;
    o.personen = [{ ink: o.ink1, pens: o.pens1, aow: v.aow1 }];
    if (metPartner) o.personen.push({ ink: o.ink2, pens: o.pens2, aow: v.aow2 });
    return { o, fout };
  }, [v, metPartner]);

  const r = fout.size ? null : bereken(o);
  const s = r?.s;
  const maatMax = LABEL[v.label][1];

  const stappen = [];
  if (r) {
    stappen.push(["Toetsinkomen" + (s === r.later ? " vanaf AOW-leeftijd" : ""), eur(s.ink)]);
    stappen.push(["Toetsrente", proc(s.toetsrente, 2)]);
    stappen.push([`Financieringslastpercentage (${s.aow ? "AOW" : "geen AOW"}, ${o.aftrek === "nee" ? "box 3" : "box 1"})`, proc(s.p * 100)]);
    stappen.push(["Toegestane maandlast", eur(s.last)]);
    if (o.lening) stappen.push(["Leningen en private lease", "− " + eur(o.lening)]);
    if (o.studie) stappen.push([`Studieschuld, ${s.brut.toLocaleString("nl-NL", { minimumFractionDigits: 2 })} × ${eur(o.studie)}`, "− " + eur(s.studie)]);
    if (o.limiet) stappen.push(["Kredietlimiet, 2% per maand", "− " + eur(s.krediet)]);
    stappen.push([`Hypotheek bij die maandlast, ${o.jaren} jaar annuïtair`, eur(s.vol)]);
    if (o.aftrek === "deels" && s.basis < s.vol) stappen.push(["Correctie niet-aftrekbaar deel", "− " + eur(s.vol - s.basis)]);
    if (s.alleen) stappen.push(["Extra voor alleenstaanden", "+ " + eur(s.alleen)]);
    if (s.lab) stappen.push(["Extra voor energielabel", "+ " + eur(s.lab)]);
    if (s.maat) stappen.push(["Extra voor verduurzaming", "+ " + eur(s.maat)]);
    stappen.push(["Maximum op inkomen", eur(r.opInkomen)]);
  }

  return (
    <section style={{ maxWidth: 1080, margin: "0 auto", padding: "40px 24px 64px" }}>
      {/* Op de telefoon staat de uitkomst boven het formulier */}
      <style>{`@media (max-width: 820px) { .mh-uitkomst { order: -1; position: static !important; } }`}</style>
      <div style={{ maxWidth: 680, marginBottom: 28 }}>
        <div style={{ display: "inline-block", padding: "4px 12px", borderRadius: "var(--radius-sm)", background: "var(--primary-ghost)", border: "1px solid var(--primary-border)", color: "var(--primary)", fontSize: 11, fontWeight: 600, marginBottom: 14 }}>Leennormen 2027</div>
        <h1 style={{ fontSize: "clamp(24px, 4vw, 32px)", fontWeight: 700, margin: "0 0 10px", color: "var(--text)", letterSpacing: "-0.025em", lineHeight: 1.2 }}>Maximale hypotheek berekenen</h1>
        <p style={{ fontSize: 15, color: "var(--text-sec)", margin: 0, lineHeight: 1.6 }}>
          Bereken op basis van uw toetsinkomen hoeveel u maximaal kunt lenen volgens de leennormen die op 1 januari 2027 ingaan. Weet u uw toetsinkomen als ondernemer nog niet? Bereken het eerst als <Link href="/toetsinkomen-zzp-nhg" style={{ color: "var(--primary)", fontWeight: 600 }}>IB-ondernemer</Link> of <Link href="/toetsinkomen-dga-nhg" style={{ color: "var(--primary)", fontWeight: 600 }}>DGA</Link>.
        </p>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "flex-start" }}>
        <form onSubmit={(e) => e.preventDefault()} style={{ flex: "1.2 1 420px", maxWidth: "100%" }}>
          <Groep titel="Inkomen">
            <Keuze label="U vraagt aan" value={v.partner} onChange={zet("partner")} opties={[["0", "Alleen"], ["1", "Met partner"]]} />
            <Keuze label="AOW-leeftijd bereikt?" value={v.aow1} onChange={zet("aow1")} opties={AOW} />
            <Bedrag label="Toetsinkomen per jaar" hint="Bruto, inclusief vakantiegeld" value={v.ink1} onChange={zet("ink1")} fout={fout.has("ink1")} />
            {v.aow1 === "10" && <Bedrag label="Inkomen vanaf AOW-leeftijd" hint="Bruto per jaar, AOW en pensioen" value={v.pens1} onChange={zet("pens1")} fout={fout.has("pens1")} />}
            {metPartner && <Keuze label="AOW-leeftijd partner bereikt?" value={v.aow2} onChange={zet("aow2")} opties={AOW} />}
            {metPartner && <Bedrag label="Toetsinkomen partner per jaar" hint="Bruto, inclusief vakantiegeld" value={v.ink2} onChange={zet("ink2")} fout={fout.has("ink2")} />}
            {metPartner && v.aow2 === "10" && <Bedrag label="Inkomen partner vanaf AOW-leeftijd" hint="Bruto per jaar, AOW en pensioen" value={v.pens2} onChange={zet("pens2")} fout={fout.has("pens2")} />}
          </Groep>

          <Groep titel="Hypotheek">
            <Veld label="Hypotheekrente (%)">
              <input type="text" {...overtypen} inputMode="decimal" value={v.rente} onChange={(e) => zet("rente")(e.target.value)} style={{ ...veld, borderColor: fout.has("rente") ? "var(--danger)" : "var(--border)" }} />
            </Veld>
            <Keuze label="Rentevaste periode" value={v.vast} onChange={zet("vast")} opties={[["lang", "10 jaar of langer"], ["kort", "Korter dan 10 jaar"], ["heel", "Korter, dan volledig afgelost"]]} />
            <Keuze label="Rente aftrekbaar in box 1?" value={v.aftrek} onChange={zet("aftrek")} opties={[["ja", "Ja, helemaal"], ["deels", "Deels"], ["nee", "Nee (box 3)"]]} />
            {v.aftrek === "deels" && <Bedrag label="Niet-aftrekbaar deel (box 3)" value={v.box3} onChange={zet("box3")} fout={fout.has("box3")} />}
            <Veld label="Looptijd in jaren">
              <input type="text" {...overtypen} inputMode="numeric" value={v.jaren} onChange={(e) => zet("jaren")(e.target.value)} style={{ ...veld, borderColor: fout.has("jaren") ? "var(--danger)" : "var(--border)" }} />
            </Veld>
          </Groep>

          <Groep titel="Woning">
            <Bedrag label="Marktwaarde" hint="Leeg laten = alleen op inkomen" value={v.waarde} onChange={zet("waarde")} fout={fout.has("waarde")} />
            <Keuze label="Energielabel" value={v.label} onChange={zet("label")} opties={LABELS} />
            <Bedrag label="Kosten verduurzaming" hint={maatMax ? "Telt mee tot " + eur(maatMax) : "Telt niet mee bij dit label"} value={v.maat} onChange={zet("maat")} fout={fout.has("maat")} />
          </Groep>

          <Groep titel="Verplichtingen">
            <Bedrag label="Leningen en private lease" hint="Bedrag per maand" value={v.lening} onChange={zet("lening")} fout={fout.has("lening")} />
            <Bedrag label="Studieschuld" value={v.studie} onChange={zet("studie")} fout={fout.has("studie")}
              hint={<>Termijn DUO per maand. Uw maandbedrag staat in <a href="https://duo.nl/particulier/studieschuld-terugbetalen/overzicht-studieschuld.jsp" target="_blank" rel="noopener noreferrer" style={{ color: "var(--primary)", textDecoration: "underline" }}>Mijn DUO</a>; zo <a href="https://duo.nl/particulier/studieschuld-terugbetalen/berekening-maandbedrag.jsp" target="_blank" rel="noopener noreferrer" style={{ color: "var(--primary)", textDecoration: "underline" }}>berekent DUO het maandbedrag</a>.</>} />
            <Bedrag label="Doorlopend krediet, creditcard" hint="Totale limiet" value={v.limiet} onChange={zet("limiet")} fout={fout.has("limiet")} />
            <Bedrag label="Partneralimentatie die u betaalt" hint="Bruto per maand" value={v.alib} onChange={zet("alib")} fout={fout.has("alib")} />
            <Bedrag label="Partneralimentatie die u ontvangt" hint="Bruto per maand" value={v.alio} onChange={zet("alio")} fout={fout.has("alio")} />
          </Groep>
        </form>

        <aside className="mh-uitkomst" style={{ flex: "1 1 340px", maxWidth: "100%", position: "sticky", top: 76 }} aria-live="polite">
          <div style={{ padding: 24, borderRadius: 12, background: "var(--primary)", color: "#fff" }}>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>
              {r && r.opWaarde !== null && r.opWaarde < r.opInkomen ? "Uw maximale hypotheek, begrensd door de woningwaarde" : "Uw maximale hypotheek"}
            </div>
            <div style={{ fontSize: "clamp(34px, 5vw, 46px)", fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.1, margin: "6px 0" }}>{r ? eur(r.max) : "–"}</div>
            {!r && <div style={{ fontSize: 13, color: "#FDE68A" }}>Controleer het gemarkeerde veld. Schrijf bedragen als 60.000, de rente tussen 0 en 15% en de looptijd van 1 tot 30 jaar.</div>}
            {r && s.basis <= 0 && <div style={{ fontSize: 13, color: "#FDE68A" }}>Bij dit inkomen en deze verplichtingen blijft er geen ruimte over.</div>}
            {r && s === r.later && <div style={{ fontSize: 13, color: "#FDE68A" }}>Uw inkomen vanaf de AOW-leeftijd bepaalt het maximum.</div>}
            {r && (
              <div style={{ marginTop: 14 }}>
                {[["Op basis van inkomen", eur(r.opInkomen)], ["Op basis van woningwaarde", r.opWaarde === null ? "Niet ingevuld" : eur(r.opWaarde)], ["Met NHG", r.nhg === null ? "Niet mogelijk, waarde te hoog" : eur(r.nhg)], ["Bruto maandlast bij " + proc(o.rente, 2), eur(r.max / factor(o.rente, o.jaren))]].map(([a, b]) => (
                  <div key={a} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "9px 0", borderTop: "1px solid rgba(255,255,255,0.15)", fontSize: 13 }}>
                    <span style={{ color: "rgba(255,255,255,0.75)" }}>{a}</span><span style={{ fontWeight: 600, textAlign: "right" }}>{b}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          {r && <RenteGrafiek o={o} onRente={zet("rente")} />}
          <Link href="/contact" style={{ display: "block", marginTop: 16, padding: "13px", borderRadius: 8, border: "1.5px solid var(--primary)", color: "var(--primary)", fontSize: 14, fontWeight: 600, textAlign: "center" }}>
            Vrijblijvend adviesgesprek plannen
          </Link>
        </aside>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 20, marginTop: 36 }}>
        <div style={{ flex: "1 1 420px", padding: 24, borderRadius: 12, background: "var(--surface)", boxShadow: "var(--shadow-sm)" }}>
          <h2 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 12px", color: "var(--text)" }}>Zo is het berekend</h2>
          {stappen.map(([a, b], i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 14, padding: "9px 0", borderBottom: "1px solid var(--border-light)", fontSize: 13, fontWeight: i === stappen.length - 1 ? 700 : 400 }}>
              <span style={{ color: i === stappen.length - 1 ? "var(--text)" : "var(--text-sec)" }}>{a}</span>
              <span style={{ color: "var(--text)", whiteSpace: "nowrap" }}>{b}</span>
            </div>
          ))}
        </div>
        <div style={{ flex: "1 1 420px", padding: 24, borderRadius: 12, background: "var(--surface)", boxShadow: "var(--shadow-sm)" }}>
          <h2 style={{ fontSize: 17, fontWeight: 700, margin: "0 0 12px", color: "var(--text)" }}>Regels en aannames</h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "var(--text-sec)", lineHeight: 1.6 }}>
            <li style={{ marginBottom: 6 }}>De percentages komen uit de <a href="https://zoek.officielebekendmakingen.nl/stcrt-2026-38415.html" style={{ color: "var(--primary)", textDecoration: "underline" }}>Wijzigingsregeling hypothecair krediet 2027</a>. Een inkomen tussen twee tabelrijen telt met de laagste van de twee.</li>
            <li style={{ marginBottom: 6 }}>Bij een rentevaste periode korter dan 10 jaar geldt de AFM-toetsrente van 5%, of uw eigen rente als die hoger is.</li>
            <li style={{ marginBottom: 6 }}>Alleenstaanden met een toetsinkomen boven € 31.000 kunnen € 18.000 extra lenen.</li>
            <li style={{ marginBottom: 6 }}>Bereikt u binnen 10 jaar de AOW-leeftijd, dan wordt ook gerekend met het inkomen daarna. Het laagste maximum telt.</li>
            <li style={{ marginBottom: 6 }}>Een studieschuld telt zwaarder mee als de hypotheekrente aftrekbaar is: 1,05 tot 1,40 keer de termijn.</li>
            <li style={{ marginBottom: 6 }}>Aanname: 2% van een kredietlimiet telt als maandlast; betaalde partneralimentatie gaat van het toetsinkomen af, ontvangen alimentatie komt erbij.</li>
            <li style={{ marginBottom: 6 }}>Het maximum is 100% van de marktwaarde, met verduurzaming tot 106%. De NHG-grens is in 2027 € 500.000, met verduurzaming tot € 530.000.</li>
            <li>Geldverstrekkers mogen minder lenen dan dit maximum. De uitkomst is een indicatie, geen aanbod.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

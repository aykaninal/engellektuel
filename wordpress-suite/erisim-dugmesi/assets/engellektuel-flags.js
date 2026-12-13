(function () {
'use strict';
/*! flag-icons 7.5.0
The MIT License (MIT)

Copyright (c) 2013 Panayiotis Lipiridis

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
/** Enhance a language select while keeping its value, options and change events authoritative. */
function attachEngFlagPicker(select, options = {}) {
  const ENG_FLAG_IMAGES = {"es":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAxNiI+PHBhdGggZmlsbD0iI2FkMTUxOSIgZD0iTTAgMGgyNHYxNkgweiIvPjxwYXRoIGZpbGw9IiNmYWJkMDAiIGQ9Ik0wIDRoMjR2OEgweiIvPjxwYXRoIGZpbGw9IiNhZDE1MTkiIGQ9Ik02IDZoM3Y0SDZ6Ii8+PC9zdmc+","tr":"data:image/png;base64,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","en":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2CAMAAABTGy/EAAABgFBMVEX//////v7+/v7//f3+/P39/f78/P37/P3++/z++fr9+Pn99/j6+/z3+Pr99fb88/T88fPz9fjx8/fw8vb77/H77vD66ezt7/Tr7fPo6/Hm6fD55+r55Of44ubk6O/j5+/h5O3c4er43uL32t/22N310tfzy9HzytDX3OfR1+TZz9vHzt6/x9nxwcnvvMTvusLvucLutL7tsbvsrLbrp7K7xNe0vtOotMyirsjpn6vnl6Tlj53ljZvkipnjh5bjhJSXpcKRn76Il7mAkLR4ia/igJDgd4jfc4TcaHvcZHjbYnXaXnLZWm/YVmuBep9dcZ9Wa5vWTWPVSF/URFzTQlnSPlbSO1TROVLQM03PLkjOLEfOK0bNJkHMIz5PZZdGXZFAWI49VYw3UIksR4MnQn8kP34gPHseOnocOHkZNncXNHYPLXEKKW4HJm0FJGsEJGsDI2oCImrMIT0BIWnLHzvLHjrLHDnKGjfKGDXKFzTJFTLJFDHJEzDIEjDIES/IEC6lDawIAAADMklEQVR42u2X+VMTMRTHH61W7qJFpB6AUApMW4FCgalyHxaUAYpaWo4CFaSc1gVEQPZfN8lL9t6ldZzRcXg/7W7efjefJJt8HyS8wKJ5SzJGM0C3rMQoSfpiyChMVUPfOW2dB3mlHZUeTH4tVWh/AKpmaNvViBtk+Ue8DKXC+dKEtlug7RNtWouQNnrx/jEq+bMlCFGsfoa11EBfZpeZDlRyTZwUK0SwahP0+fWwm73b9hEh73G8veKENps41vor4IHDJS89w9vGjSKEClMe6P+uYtEYd0H0VCvtmji+TSgfhqq39NnNNAd5tADSxhNoZXg3MxX4NLTjLLT5FAIpHVZnTgJJ2g1BJeJ9aMXnvkUHoZPJ+xwryUcDhg4lKiQdk6Zehnfex5vGjuyE9sLgnUWAco7FPgvs2wTvxTJLT9Ria9eOtVDWL7C6Qc1UhKQ9BS8VEMNnIbSrYIlRwL6rQhq8i7ggbzIJhRSsCi2WVkiineZ47+owq9okBO0rbCijoJ9fnZCUjwm8dFCsMoNQ9EKL5Ro/kqyEyMR6IHpGU5UNwSC0Si8Elm9R+4eD7n8nS43j8Q3BLKSskNCu7lVwDuMY/Xb8DaFuxxhWheacM0H+Q3EndCf0bwmNOsacmpl0zvyftxHdfkkPJRblIz9l2Wsh1DAvjix6Ttvt2cQFYDxP0vR6qx6531zRu1kvdQ42QuTgxoissf3fbY0WTPMjq2bKUuhowqXBkq9el9mNUR1bFJfEyQ4emIUMWMRV+htNQi08R3FrLdtGIQWr5xvDqidm2WwicoM8K8D842qE4BW0QofjYMDyEPtuYWuoJ9Y4z2viYQf2VaHPXQJrmWM1bdkZre2XPBedJ/GwWHxQoUUfb+sVWLG8vfU7EHh4uK/3YPEBKlblzA1iiarEzowu1GjHgXol8mFQsPADmaBaJ9naYwUPFxyxOf4sPBRYpxyLD56jYVfw8I8hDsWjs/8arNtKiAXegbL4pdbDYlmRDurLP8eiJtfJ+9DB3FcKZ/JMN1vFlVkHQ7o/xg6rmMJP4EH/BRVCrEzQXNXeWormxIwTD8//P+KIY/nSi+PDMa7kTfwCzLOyXPnHUokAAAAASUVORK5CYII=","de":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2AgMAAAAZqzdlAAAACVBMVEX/zAD/AAAAAAF05iypAAAAHUlEQVR42mNcxYAOmBhGhSgUYgwdDQnqC40CWgAATA0BRtmSiz8AAAAASUVORK5CYII=","fr":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2AgMAAAAZqzdlAAAACVBMVEX////hAA8AAJF8ItL+AAAAJUlEQVR42u3IQRUAIAgFsElHCGlKAtjA93fcuWBAg/JIpVJ/1gIsHQHBOlrjOwAAAABJRU5ErkJggg==","ru":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2AgMAAAAZqzdlAAAACVBMVEX///8AOabVKx69XQKiAAAAHUlEQVR42mNgGAXUB4yhGEJMDKNCFAqxjIYqDYQAuu0A9PdgTNAAAAAASUVORK5CYII=","az":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2CAMAAABTGy/EAAAA81BMVEX//////v7//f3//P3++Pn+9/j96uz96ev96Or84OL83+H82Nv81tn7zND7ys76x8v6xsr6xcn6xMn5vsL5vMH5s7j5rrT5rbP4q7H4qrH4pq33paz3pKr3o6r3oKc/nDUCuOIAueT2lp72lJz2j5j2j5f1jZX1ipL1iZL1h5D1hY71hI30eYP0d4HyanXyaXTyaHPyZnLyYm7yYGzyYGvyX2vyXGnwUF3wT1zwS1nwSVfwSFbvSFbwR1XwRFLvRFLvQVDvQE/vQE7vPk3vPUzvPEvvO0ruNkXuMUDuMEDuMD/tLz7tLDztLDvtKzvrKjntKTnS+guiAAAA8klEQVR42u3U127CMBQG4B/Kpqyyy96EkYRZWmjZ0DL9/k+DpYghVAlk5yryfxH53HzS8YkPsjl9AgEJSEACMhx0JA/yuybP5AH0EbMBFn9jzwftUmbAKymKFB3yQPsg4Ohq5/4XB5SnzuRczP/IkhGaWoDepdr+fKbplwUq0fu5VsliyqYGFiyQD5Bu5mcC8M7UmhNQL/NrhV8o9FpfMUAuQLmD3LWVPq0lmFor/3PZSxZoZgU61/GPmcdPCoBdjx+SHEJUamvn3ojr0abpo/VUZbkS+eZcI4O4A7C+NQ+8+4hm8+Riy+gUAQlIQAIyHHQC/2i4FKQVQZgAAAAASUVORK5CYII=","tk":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2CAMAAABTGy/EAAABgFBMVEX9/v7t9vLE4tLEwrjArJS7o2nQlTXQiDC9iVCzlYqpk0GziX2WzK+Bw59is4ibk22HiEhfmWVDpHA4n2cfklQTjUwMikYFhkEAhD3qfS7nci7Scy+7eTG5fWK4gDG4gDC3czG3bTGwfFizeDGycnWxcjKzcjGwbEWybjGyazDkZS7hXS+5ZjG9XTGzZj60ZjG3aTCyYDGxXDLfUy/dTi/CTDGwVzq0WDGzTzTWQC/YPDDSNTDQMTDVMDC9QjfAPDTCNjGxMzbQKzDJLTHRKDDKKTDALDGzLjLSJjDPJzCneUSNfE+kb1+Obj5ze0N2dTV8b1JrcD6paE+pYzKrajGWZ0KZYDSCZ0CGYD54YzdtZD2rV0SfWDmiTzaFWECITTxvVDpqSjieQkCbODWrMjKfMjSBQTaFODVuRjddeENYcTdKcDpGbjxaaztUajlFazg4bDk2bDk4az0QfDwqbj1JZThEZTlLYjszYzxXWjpVVTpbTzlfSjdIWTtKUzk6WTq4ELZEAAADsElEQVR42qWWWXPaWBCFWQKUAIMHMAGVIuNBEMxSmMURxsMSNokMBBEogswWAgbZBIgNMZtBf33kBZzMk6zbD9Itleqr7j6nu67ItI1rP+LOppl2m8lkvYivYHpdiHanG+tpb5UvYWVMu+pF0TvBoJ+Othw/st5+h1SY9P74l2DQoFNA/PONIcr0c9BfnZHw0i6+qP5dUx8/5i61f+eoOwCQtAERKyy3mihr6GIH0uheW1p8I8lRrczkR/GDfB0fPn8+kGge33o974zsHUqrwuo5/CRf6Fh3GR1wSam5956Or2oonky3tc1qoZ2O4y/yHxhMOjVHOxAb+IGKPkc5ST5GsmzBt4Y0SvZMprcPJ4maH+jajXrI5/AcnhQfvhk0RpPe+PyDWsyzR7YYmUXQUslykiZjTz3SSX4rZ09k5AUae92K8uxHqTSYlRSI98nZht+arOYLSq2nlv2LRuPi89F0nd2OiFGteT6I+ZZGTtuhfqVer3RCzJTcqWbcVabmC5rP6r0Gjje+VRZz8v8joheJeMo/SC7miv2rRuPqs2K+SAz//E8jFmn4GtIeLbeWI6ttuKgjp5bdGjHo9DqNRCTW8R6Rw2g2dWr3NxA8kY0qXkoz7Kklao2R99Be+2yl9JMfE16bV/iq5Xb2SWILQvxF4fsIjWYqnkI+X/BUMqdAO5soW1l2NmNZ1Nq1CAcNuhv6ot/p9y/73+hNF2BnE/djhonvQzGGGd8TADubWI2ZXlS1H2WYAQho3GVpun/Z6XR7NM1eCi9tbCFsNna9WGzYvLV7BNAja4zI+75WKgVfhYgByH/tQ/0pkshkCDLrR33CDVl0O46TqUgiEUkljx1u4SPy8zB0HobNsNkMh89DhwDy2/+B81/zo2GVrjgTdgBnx+Dq/ea29v120644Y0PhGTmrk6tPV60W95hUXQCluaYm5SflaMQ9TNMgwPQH4Tt2ta7V1iv2xhkEuLG5g/ByOWk2p8slHHQDONsWC7pgM46bza5AzAqg2hGCk+FAMBgIkx7EIly1Iv5yrTl24ADORvF4mlZqtRD1cNES3uwbR7ql9bkhGYRBzbQDxNm0/J08h33JvVFJqRiAaiT9/oMMU2EqFQZRJICzSUpVe5ODIEwWcleBQE2pTPWuVnvvgJQtEFAkQFCQVCaTozQROAcAhQMk2aUomu6SZCAMkpErvL0eh50RkB7BgS0oCAM1+8zsijxgIi7zGRCI5Ha/kwtu+5NgIC7OUqmzx8NrQf8BLsIKubgyPJoAAAAASUVORK5CYII=","el":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2AgMAAAAZqzdlAAAADFBMVEX////+/v8OX68NXq8hpzvEAAAAS0lEQVR42mP4//8/A/9/ZMDEgAHIFmKB0r83IMSgNn6hgvHECcEAP6Yf/9DIRtr6ERaqjKEYNtIoHvGEKv0A43+aeohl9fD3IxYhADJMO/QWo6yZAAAAAElFTkSuQmCC","zh":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2CAMAAABTGy/EAAAA8FBMVEX//wD//AD/+wH+9QL+9AL+8wL+8QL+8AL+7QP94gX94QX94AX83Ab82gb81wf81Af80wf80gf7ywj7yQn7xAr6wgr6wQr6wAr6uQv6twz5sg35sgz4pg/4ow/4oQ/3mhD3lhH3lRH3kxL3kRL3kBL3jhL2jRP2iBP2hhT2hBT2gRT1ehb1dBf0bRj0ZhnzYRrzXxryWBvyVxvyVRzyUhzyURzyUB3yTB3xSh3xSR7xQx/xQh/xQR/xPh/wOCDwMyHvMCLvLiLvLCLvKSPvJyPvJiPvJSTvJCTvIyTuIiTuISTuICTuHyXuHiXuHSXuHCUc0TL4AAABIklEQVR42u3VWVPCMBAA4IUCCpWigqgg0nofHF4gRQsoiEpK9///GwsDQ6pPm2QYH7IPnc1k5ptNNk0AFQWsBQqUQC5eMyXQjWX4wlCPy1sA211RaG+1K58n59mpaEUdcPnhrXDXbHD44aygFqJPh0xI/+545bQ8JEMdgOjaENs7UKEsrVfYCMMIIWOWFJbd+24eJaxHSkXsKg7LiDuT1Xz3jLpHz1sLJ/PEz3+9k7s2zs+d/Fj6pzXnUDqQhdxQyf3t2z0ZsiFVx8Zm9Ezi0MIPImTu98Pv4IBfG7tIQfKOBnm1RVLz+PlDsJVctUHpxZGHJj4yJn1DTj08Fr6PIuFkk29KoAeIFV8VQKPq5a6qd635/15aDWlIQxrSkIY0JBk/Hx+MeVEYCGUAAAAASUVORK5CYII=","ar":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2CAMAAABTGy/EAAABgFBMVEX////+/v78/f34+vn2+Pfz9/Tx9fPv9PHv9PDu9PDu8/Dr8e3q8Ozp8Ozo7+vn7url7ejj6+bi6+Xh6uTg6eTf6ePd5+Ha5t/Z5N3Y5N3W4trU4dnS4NfR39fO3dTM29LH2M7F1svC1cnB1MnA08e/08a90sW80cS70MO4zcC1zL6yyruwyLmvx7itxrarxbWqxLOow7KmwbGkwK+jv62hvqygvaucuqeauKWXt6OVtaKUtaCSs56OsJuMr5mJrZeGq5SFqpODqZKAp499pYx8pIt7o4p6ool4oYd1n4VznoNynYNwnIFumn9smX1ql3tpl3tnlnlmlXhllXdllHZkk3ZiknRfkHJdj3BZjGxXimpWiWpUiGhTiGdSh2ZQhWRPhGNLgmBIgF1Gf1xFflpCe1g/elU9eFQ7dlE6dlE4dU81c0wzcUsxcEkwb0gvbkcsbEQoakEmaEAmaD8kZz0hZTsgZDoeYzgcYTcbYTYbYDUaYDQZXzMYXjMXXjIWXTEft5+WAAACwElEQVR42u3V6U9aQRAA8IdcLYcgIijIaVEBlUsQeAjIIcgN5YZyyCECcsghV51/vdTEpEmTPtv6pc2bD5vdZPPLZCY7i8A7BYJDOIRDfwGNYLGcAiz/AHpwT6JZ07NrAmAuVYpT/7XLZt8sJcG7Sg76sOr1h3dTmL8ho1hb4L6xcV0AxnD1fjuU1J0ojqnEkqNMCehhyLZfqL0PqgEWNGpnpHRmjHqgh9RBNubcuGspq5o+Y0/d6lJcpN6SpyYbxWrhORY0uLHLhdJbmTERVdZbp1LDlyxr8MHj+ngRr3AKIoA0ZTdwElYGsaDHT1aphCmQo04YycYKg5vI1CJy50K05ymwexSw8AIbuaO5xY5ZI6mXgxyLzvIGgKdVrem9qT9U7eeTDLEMktbmUG8EskwAfu0b2l9XXOfOGzsFrz2EOJnzlLjHokVaXP5ClTusPnfiAiEd8lJMaGbiolc8CQkhEwhtUV5QgVsrgdwcs2U+UwSNdBUJWZiYaHIwIbu/67lisfkCX6cDaSfqViA0XWU0JjcYtqDfXuqrVHEJo83ChL5CxJqbZSwiMI+fZGE/cZuIrMNCBp3enzUBXOqi+oMLJib02BYbetebjkOoo5L9hZ4HTQZCU7Yo0Dd7PhuT4r4iawyJt7Gg+1zhhIPQgpwQpMiyQYKy65T7h4sVbMHqNOlI7/OFhIZvUtnBghKOFj0e8m6ddY+ohOwlqdzhI6qhOVTLParks0MPOrmMxnrPejUWVBMBSkL2I01NbGYj8MoA87T1rpuZNWiCPjg3aus76JWI237LGJm9vu3p1x+a0Fyt1/H37bJZX+KjFof+aWg86HQ63dFo9PRyjOd/E0pRqVTWFvVlEr0Ghc4V7uwqNT9/IL/KaJBwu3yBcCpdLN7Wa8V15FOpYEB7ZDzj09+hRlWFViMX4+3HIRz6H6BvYr7s7lbrPWwAAAAASUVORK5CYII=","fa":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2CAMAAABTGy/EAAABgFBMVEX//////v7//f3//Pz++vr+9vb7/fv2+PTt9+/n9Or98vL97+/86ur75eX74uLg8eTk7eLa79/N6dP74eH639/63Nzl1s2f1ayb1KiY0qaW0aT3yMj2v7/zr6/ypqaU0KKS0KGyv6CRz5+Pz52MzZuKzJmHy5eCyZOAyJF+x499xo57xo16xYt4xIl1w4d0w4ZzwoZywoVzwYVwwIJuwIFuv4Fsv4Bqvn1nvXtmvHplvHpiundduHJRs2dMsGNJr2BDrVwjn0DwmZnvlJTvkpLvj4/ui4vth4fuhITtgoLsgIDsfX3sfHzse3vre3vseXnrd3fqdnbrdXXrdHTrc3PrcnLqcXHqbm7pb2/qbGzpZ2fnXl7nWlrnWFjnVlbmVFTlT0/lSEjkQkLjPz/iPT3iOjriNzfhMzPhMTHhLy/gLi7gLCzgKirgKCjfJibfIyPfHx/eHR3eHBzdGxveGhreGRndFhbcFBTcERHcDw/cDg7cDAzbCQnbBwfbAwPaAACXhtIiAAAC/0lEQVR42u2TW08aURCAB4R64xLFjcB2gSAqKKAU5KaIdRFBQBC5rYDgoiAid1Fwxf3rPaAmpi9twJemTDLJni8zXybnzMLPLwqYiCaiieh/Fe1YrG6j3m0yGU02u8PuMG1vmVxG3YHVarbu2e3vYGvjYFjhsDt3B8BteGux2p32vSEAs1qsl8kNmyqZfFG6viGXOlfEWplMa9YsLy/LtHql1IGAXG5BFdJF6ZpetWJWiQ1S+ZZOpdYsSnV6zfqmbGEbVm0Gs2p136LV7Es3VS6bYW133aJc27eta1xqndpl0685dRblysGOVuMeVDiMq1aDRa08QC3uZb16b8+s+bFjBpiZBfgmBoCFQX5DYOYTEH+Ahc9g9qMc5ew0wPQA/CnmSAVxBGMHR8Q9jCcVXBFnPA8eIYTw2AEREcHH8ShKkjjAywtAQlRSjDFPH00EwCAREcZfsJFF2QK3IwLoMgBLbU4hM7Ko6xOyUwCPPQAeKzx+GtXDZwmc5QN0umgJWJxgeaM+PUNgLHqsJhoFZzHieeQVoEl+3w9QfwQI9Hmeq5Hv6DALua4Aah0QdC8heziyiFcW4q9ZTrXNzfUx4S1v9EXC4uBh05VWmiUhho2z2nNz4H1l+q9e4M+N97NhR7HiK1uivPjY//8UeHzA4f7F9AJ0q0L0sYRSghrm5z8B0dQb4Eo+AO+tZXgYpACtLB8BunRP0zd1mqbbKJsFmr4r/wbKdzRdaL6DxjU9bBkeBlkr0nSxRkPi/DQfj90Ez0KpUyqboYKJWDCXCJVCsWAqSWUyyUAiGrhMnlVC0XDyjMpkLwKJyGn+PFYMRsOpCGrJBhNn4Txc+LGch0xf+rze7/4QFT7JnEhyJEld+Q8Jhe+ECvnSJ5KMh8xd+o6OcH+AipxfHC/lSTKd8R8HcF8gFUtHvVgeaq3rXvmW6TXuW8WHSuu5U3u47pXKDFO/r1eblYdep9Yu9G7LL8+N+86ggnmsNt9amtWn606lyXSrjZsusF8UE9FENBH9Y6JfAJLEK7jPbzgAAAAASUVORK5CYII="};
  const installed = Symbol.for('engellektuel.flagPicker.sync');
  if (select[installed]) return select[installed];
  if (!select.parentNode || !select.options.length) return () => {};

  const doc = select.ownerDocument;
  const nativeControl = select.closest('label, .language-control') || select;
  const wrapper = doc.createElement('span');
  wrapper.className = 'eng-flag-picker';
  const node = (tag, className, parent) => {
    const element = doc.createElement(tag);
    element.className = className;
    parent.appendChild(element);
    return element;
  };
  const trigger = node('button', 'eng-flag-trigger', wrapper);
  trigger.type = 'button';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  const flag = node('img', 'eng-flag-image', trigger);
  flag.alt = '';
  const arrow = node('span', 'eng-flag-caret', trigger);
  arrow.setAttribute('aria-hidden', 'true');

  const baseCode = value => String(value || '').toLowerCase().split(/[-_]/)[0];
  const activeOption = () => select.options[select.selectedIndex] || select.options[0];
  function syncTrigger() {
    const selected = activeOption();
    const effective = ENG_FLAG_IMAGES[baseCode(selected.value)] ? baseCode(selected.value) :
      baseCode(options.getLanguage?.() || doc.documentElement.lang);
    const chosen = Array.from(select.options).find(option => baseCode(option.value) === effective);
    const effectiveText = chosen?.label || selected.label;
    const label = options.getLabel?.() || select.getAttribute('aria-label') || 'Language';
    const description = [label, effectiveText];
    if (selected !== chosen && selected.label !== effectiveText) description.push(selected.label);
    trigger.setAttribute('aria-label', description.join(' · '));
    trigger.title = description.join(' · ');
    trigger.disabled = select.disabled;
    flag.dataset.flag = effective;
    flag.src = ENG_FLAG_IMAGES[effective] || ENG_FLAG_IMAGES.en;
    return {selected,label};
  }
  function install(sync) {
    select.addEventListener('change', sync);
    nativeControl.after(wrapper);
    nativeControl.hidden = true;
    nativeControl.classList.add('eng-flag-native');
    select.hidden = true;
    select[installed] = sync;
    sync();
    return sync;
  }
  if (options.sheet) {
    return install(attachLanguageSheet(select,trigger,options.sheet,ENG_FLAG_IMAGES,syncTrigger));
  }

  const menu = node('span', 'eng-flag-menu', wrapper);
  menu.id = 'eng-flag-menu-' + (doc.defaultView.crypto?.randomUUID?.() || Math.random().toString(36).slice(2));
  menu.setAttribute('role', 'listbox');
  menu.hidden = true;
  trigger.setAttribute('aria-controls', menu.id);
  const usesPopover = typeof menu.showPopover === 'function';
  if (usesPopover) menu.setAttribute('popover', 'auto');
  let open = false;
  let rows = [];
  let typeBuffer = '';
  let typedAt = 0;

  function sync() {
    const {selected,label} = syncTrigger();
    menu.setAttribute('aria-label', label);
    if (open) {
      for (const row of rows) {
        row.button.setAttribute('aria-selected', String(row.option === selected));
        row.text.textContent = row.option.label;
      }
    }
  }

  function watchOutside(event) {
    if (!event.composedPath().includes(wrapper)) close(false);
  }
  function hideState(restore) {
    open = false;
    menu.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    doc.removeEventListener('pointerdown', watchOutside, true);
    if (restore) trigger.focus({preventScroll:true});
  }
  function close(restore) {
    if (!open) return;
    if (usesPopover && menu.matches(':popover-open')) menu.hidePopover();
    hideState(restore);
  }
  function pick(option) {
    close(true);
    if (select.value === option.value) {
      options.onReselect?.(option);
      return;
    }
    select.value = option.value;
    select.dispatchEvent(new Event('input', {bubbles:true}));
    select.dispatchEvent(new Event('change', {bubbles:true}));
    sync();
  }
  function focusRow(row) {
    if (!row) return;
    row.button.focus({preventScroll:true});
    row.button.scrollIntoView({block:'nearest', inline:'nearest'});
  }
  function show(last) {
    if (open) return;
    menu.replaceChildren();
    rows = [];
    for (const option of select.options) {
      if (option.hidden || option.disabled) continue;
      const button = node('button', 'eng-flag-option', menu);
      button.type = 'button';
      button.tabIndex = -1;
      button.setAttribute('role', 'option');
      const code = baseCode(option.value);
      if (Object.hasOwn(ENG_FLAG_IMAGES, code)) {
        const icon = node('img', 'eng-flag-image', button);
        icon.alt = ''; icon.dataset.flag = code; icon.src = ENG_FLAG_IMAGES[code];
      } else {
        const marker = node('span', 'eng-flag-auto', button);
        marker.setAttribute('aria-hidden', 'true');
        marker.textContent = '↻';
      }
      const text = node('bdi', 'eng-flag-name', button);
      if (option.lang || ENG_FLAG_IMAGES[code]) text.lang = option.lang || code;
      rows.push({option, button, text});
      button.addEventListener('click', () => pick(option));
    }
    open = true;
    sync();
    menu.hidden = false;
    if (usesPopover) menu.showPopover();
    trigger.setAttribute('aria-expanded', 'true');
    doc.addEventListener('pointerdown', watchOutside, true);
    typeBuffer = '';
    focusRow(last ? rows[rows.length - 1] : rows.find(row => row.option === activeOption()) || rows[0]);
  }
  trigger.addEventListener('click', () => open ? close(true) : show(false));
  trigger.addEventListener('keydown', event => {
    if (!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return;
    event.preventDefault();
    show(event.key === 'End' || event.key === 'ArrowUp');
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault(); event.stopPropagation(); close(true); return;
    }
    if (event.key === 'Tab') { close(true); return; }
    const index = rows.findIndex(row => row.button === event.target);
    if (index < 0) return;
    let next;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = rows.length - 1;
    else if (event.key === 'ArrowDown') next = (index + 1) % rows.length;
    else if (event.key === 'ArrowUp') next = (index + rows.length - 1) % rows.length;
    else if (event.key.length === 1 && event.key !== ' ' && !event.altKey && !event.ctrlKey && !event.metaKey) {
      const now = Date.now();
      typeBuffer = (now - typedAt > 650 ? '' : typeBuffer) + event.key.toLocaleLowerCase();
      typedAt = now;
      for (let step = 1; step <= rows.length; step++) {
        const candidate = (index + step) % rows.length;
        if (rows[candidate].option.label.toLocaleLowerCase().startsWith(typeBuffer)) { next = candidate; break; }
      }
    }
    if (next !== undefined) { event.preventDefault(); event.stopPropagation(); focusRow(rows[next]); }
  });
  menu.addEventListener('toggle', event => {
    if (event.newState === 'closed' && open && !menu.matches(':popover-open')) hideState(false);
  });
  wrapper.addEventListener('focusout', event => {
    if (open && event.relatedTarget && !wrapper.contains(event.relatedTarget)) close(false);
  });
  return install(sync);
}

// This view stays within the widget's modal. Other callers keep the compact flag list.
function attachLanguageSheet(select, trigger, view, flags, syncTrigger) {
  const {panel,sheet,title,hint,closeButton,choices,background} = view;
  trigger.removeAttribute('aria-haspopup');
  trigger.setAttribute('aria-controls',sheet.id);
  const rows = [];
  let parentScroll = 0;
  for (const option of select.options) {
    if (option.hidden || option.disabled) continue;
    const button = document.createElement('button');
    button.className = 'language-choice';
    button.type = 'button';
    button.dataset.value = option.value;
    let marker;
    if (Object.hasOwn(flags,option.value)) {
      marker = document.createElement('img');
      marker.className = 'eng-flag-image';
      marker.alt = '';
      marker.dataset.flag = option.value;
      marker.src = flags[option.value];
    } else {
      marker = document.createElement('span');
      marker.className = 'language-auto';
      marker.setAttribute('aria-hidden','true');
      marker.textContent = '↻';
    }
    const name = document.createElement('bdi');
    name.className = 'eng-flag-name';
    if (option.lang) name.lang = option.lang;
    const dot = document.createElement('span');
    dot.className = 'language-choice-dot';
    dot.setAttribute('aria-hidden','true');
    button.append(marker,name,dot);
    choices.append(button);
    rows.push({button,option,name,dot});
    button.addEventListener('click',() => {
      closeSheet(true);
      if (select.value === option.value) return;
      select.value = option.value;
      select.dispatchEvent(new Event('input',{bubbles:true}));
      select.dispatchEvent(new Event('change',{bubbles:true}));
    });
  }
  function sync() {
    const {selected} = syncTrigger();
    title.textContent = view.titleText();
    hint.textContent = view.hintText();
    closeButton.setAttribute('aria-label',view.closeText());
    rows.forEach(({button,option,name,dot}) => {
      name.textContent = option.label;
      button.setAttribute('aria-pressed',String(option === selected));
      dot.hidden = option !== selected;
    });
  }
  function openSheet() {
    if (!sheet.hidden) return;
    parentScroll = panel.scrollTop;
    background.forEach(item => { item.hidden = true; });
    sheet.hidden = false;
    panel.scrollTop = 0;
    panel.setAttribute('aria-labelledby',title.id);
    panel.removeAttribute('aria-describedby');
    trigger.setAttribute('aria-expanded','true');
    sync();
    const active = rows.find(row => row.option.selected) || rows[0];
    const target = active?.button || closeButton;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function closeSheet(restore) {
    if (sheet.hidden) return false;
    sheet.hidden = true;
    background.forEach(item => { item.hidden = false; });
    panel.setAttribute('aria-labelledby',view.panelTitle.id);
    panel.setAttribute('aria-describedby',view.panelHint.id);
    trigger.setAttribute('aria-expanded','false');
    panel.scrollTop = parentScroll;
    if (restore) trigger.focus({preventScroll:true});
    return true;
  }
  trigger.addEventListener('click',openSheet);
  trigger.addEventListener('keydown',event => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      openSheet();
    }
  });
  closeButton.addEventListener('click',() => closeSheet(true));
  sheet.addEventListener('keydown',event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeSheet(true);
      return;
    }
    const index = rows.findIndex(row => row.button === event.target);
    if (index < 0) return;
    let next;
    if (event.key === 'ArrowDown') next = (index + 1) % rows.length;
    else if (event.key === 'ArrowUp') next = (index - 1 + rows.length) % rows.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = rows.length - 1;
    else return;
    event.preventDefault();
    rows[next].button.focus();
  });
  sync.closeSheet = closeSheet;
  return sync;
}

window.EngFlagPicker = attachEngFlagPicker;
})();

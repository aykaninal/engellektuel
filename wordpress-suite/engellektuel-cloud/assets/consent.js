(function() {
  "use strict";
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
  var _a;
  function attachEngFlagPicker(select, options = {}) {
    var _a2, _b;
    const ENG_FLAG_IMAGES = { es: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 3 2'%3E%3Cpath fill='%23aa151b' d='M0 0h3v2H0z'/%3E%3Cpath fill='%23f1bf00' d='M0 .5h3v1H0z'/%3E%3C/svg%3E", "tr": "data:image/png;base64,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", "en": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2CAMAAABTGy/EAAABgFBMVEX//////v7+/v7//f3+/P39/f78/P37/P3++/z++fr9+Pn99/j6+/z3+Pr99fb88/T88fPz9fjx8/fw8vb77/H77vD66ezt7/Tr7fPo6/Hm6fD55+r55Of44ubk6O/j5+/h5O3c4er43uL32t/22N310tfzy9HzytDX3OfR1+TZz9vHzt6/x9nxwcnvvMTvusLvucLutL7tsbvsrLbrp7K7xNe0vtOotMyirsjpn6vnl6Tlj53ljZvkipnjh5bjhJSXpcKRn76Il7mAkLR4ia/igJDgd4jfc4TcaHvcZHjbYnXaXnLZWm/YVmuBep9dcZ9Wa5vWTWPVSF/URFzTQlnSPlbSO1TROVLQM03PLkjOLEfOK0bNJkHMIz5PZZdGXZFAWI49VYw3UIksR4MnQn8kP34gPHseOnocOHkZNncXNHYPLXEKKW4HJm0FJGsEJGsDI2oCImrMIT0BIWnLHzvLHjrLHDnKGjfKGDXKFzTJFTLJFDHJEzDIEjDIES/IEC6lDawIAAADMklEQVR42u2X+VMTMRTHH61W7qJFpB6AUApMW4FCgalyHxaUAYpaWo4CFaSc1gVEQPZfN8lL9t6ldZzRcXg/7W7efjefJJt8HyS8wKJ5SzJGM0C3rMQoSfpiyChMVUPfOW2dB3mlHZUeTH4tVWh/AKpmaNvViBtk+Ue8DKXC+dKEtlug7RNtWouQNnrx/jEq+bMlCFGsfoa11EBfZpeZDlRyTZwUK0SwahP0+fWwm73b9hEh73G8veKENps41vor4IHDJS89w9vGjSKEClMe6P+uYtEYd0H0VCvtmji+TSgfhqq39NnNNAd5tADSxhNoZXg3MxX4NLTjLLT5FAIpHVZnTgJJ2g1BJeJ9aMXnvkUHoZPJ+xwryUcDhg4lKiQdk6Zehnfex5vGjuyE9sLgnUWAco7FPgvs2wTvxTJLT9Ria9eOtVDWL7C6Qc1UhKQ9BS8VEMNnIbSrYIlRwL6rQhq8i7ggbzIJhRSsCi2WVkiineZ47+owq9okBO0rbCijoJ9fnZCUjwm8dFCsMoNQ9EKL5Ro/kqyEyMR6IHpGU5UNwSC0Si8Elm9R+4eD7n8nS43j8Q3BLKSskNCu7lVwDuMY/Xb8DaFuxxhWheacM0H+Q3EndCf0bwmNOsacmpl0zvyftxHdfkkPJRblIz9l2Wsh1DAvjix6Ttvt2cQFYDxP0vR6qx6531zRu1kvdQ42QuTgxoissf3fbY0WTPMjq2bKUuhowqXBkq9el9mNUR1bFJfEyQ4emIUMWMRV+htNQi08R3FrLdtGIQWr5xvDqidm2WwicoM8K8D842qE4BW0QofjYMDyEPtuYWuoJ9Y4z2viYQf2VaHPXQJrmWM1bdkZre2XPBedJ/GwWHxQoUUfb+sVWLG8vfU7EHh4uK/3YPEBKlblzA1iiarEzowu1GjHgXol8mFQsPADmaBaJ9naYwUPFxyxOf4sPBRYpxyLD56jYVfw8I8hDsWjs/8arNtKiAXegbL4pdbDYlmRDurLP8eiJtfJ+9DB3FcKZ/JMN1vFlVkHQ7o/xg6rmMJP4EH/BRVCrEzQXNXeWormxIwTD8//P+KIY/nSi+PDMa7kTfwCzLOyXPnHUokAAAAASUVORK5CYII=", "de": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2AgMAAAAZqzdlAAAACVBMVEX/zAD/AAAAAAF05iypAAAAHUlEQVR42mNcxYAOmBhGhSgUYgwdDQnqC40CWgAATA0BRtmSiz8AAAAASUVORK5CYII=", "fr": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2AgMAAAAZqzdlAAAACVBMVEX////hAA8AAJF8ItL+AAAAJUlEQVR42u3IQRUAIAgFsElHCGlKAtjA93fcuWBAg/JIpVJ/1gIsHQHBOlrjOwAAAABJRU5ErkJggg==", "ru": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2AgMAAAAZqzdlAAAACVBMVEX///8AOabVKx69XQKiAAAAHUlEQVR42mNgGAXUB4yhGEJMDKNCFAqxjIYqDYQAuu0A9PdgTNAAAAAASUVORK5CYII=", "az": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2CAMAAABTGy/EAAAA81BMVEX//////v7//f3//P3++Pn+9/j96uz96ev96Or84OL83+H82Nv81tn7zND7ys76x8v6xsr6xcn6xMn5vsL5vMH5s7j5rrT5rbP4q7H4qrH4pq33paz3pKr3o6r3oKc/nDUCuOIAueT2lp72lJz2j5j2j5f1jZX1ipL1iZL1h5D1hY71hI30eYP0d4HyanXyaXTyaHPyZnLyYm7yYGzyYGvyX2vyXGnwUF3wT1zwS1nwSVfwSFbvSFbwR1XwRFLvRFLvQVDvQE/vQE7vPk3vPUzvPEvvO0ruNkXuMUDuMEDuMD/tLz7tLDztLDvtKzvrKjntKTnS+guiAAAA8klEQVR42u3U127CMBQG4B/Kpqyyy96EkYRZWmjZ0DL9/k+DpYghVAlk5yryfxH53HzS8YkPsjl9AgEJSEACMhx0JA/yuybP5AH0EbMBFn9jzwftUmbAKymKFB3yQPsg4Ohq5/4XB5SnzuRczP/IkhGaWoDepdr+fKbplwUq0fu5VsliyqYGFiyQD5Bu5mcC8M7UmhNQL/NrhV8o9FpfMUAuQLmD3LWVPq0lmFor/3PZSxZoZgU61/GPmcdPCoBdjx+SHEJUamvn3ojr0abpo/VUZbkS+eZcI4O4A7C+NQ+8+4hm8+Riy+gUAQlIQAIyHHQC/2i4FKQVQZgAAAAASUVORK5CYII=", "tk": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2CAMAAABTGy/EAAABgFBMVEX9/v7t9vLE4tLEwrjArJS7o2nQlTXQiDC9iVCzlYqpk0GziX2WzK+Bw59is4ibk22HiEhfmWVDpHA4n2cfklQTjUwMikYFhkEAhD3qfS7nci7Scy+7eTG5fWK4gDG4gDC3czG3bTGwfFizeDGycnWxcjKzcjGwbEWybjGyazDkZS7hXS+5ZjG9XTGzZj60ZjG3aTCyYDGxXDLfUy/dTi/CTDGwVzq0WDGzTzTWQC/YPDDSNTDQMTDVMDC9QjfAPDTCNjGxMzbQKzDJLTHRKDDKKTDALDGzLjLSJjDPJzCneUSNfE+kb1+Obj5ze0N2dTV8b1JrcD6paE+pYzKrajGWZ0KZYDSCZ0CGYD54YzdtZD2rV0SfWDmiTzaFWECITTxvVDpqSjieQkCbODWrMjKfMjSBQTaFODVuRjddeENYcTdKcDpGbjxaaztUajlFazg4bDk2bDk4az0QfDwqbj1JZThEZTlLYjszYzxXWjpVVTpbTzlfSjdIWTtKUzk6WTq4ELZEAAADsElEQVR42qWWWXPaWBCFWQKUAIMHMAGVIuNBEMxSmMURxsMSNokMBBEogswWAgbZBIgNMZtBf33kBZzMk6zbD9Itleqr7j6nu67ItI1rP+LOppl2m8lkvYivYHpdiHanG+tpb5UvYWVMu+pF0TvBoJ+Othw/st5+h1SY9P74l2DQoFNA/PONIcr0c9BfnZHw0i6+qP5dUx8/5i61f+eoOwCQtAERKyy3mihr6GIH0uheW1p8I8lRrczkR/GDfB0fPn8+kGge33o974zsHUqrwuo5/CRf6Fh3GR1wSam5956Or2oonky3tc1qoZ2O4y/yHxhMOjVHOxAb+IGKPkc5ST5GsmzBt4Y0SvZMprcPJ4maH+jajXrI5/AcnhQfvhk0RpPe+PyDWsyzR7YYmUXQUslykiZjTz3SSX4rZ09k5AUae92K8uxHqTSYlRSI98nZht+arOYLSq2nlv2LRuPi89F0nd2OiFGteT6I+ZZGTtuhfqVer3RCzJTcqWbcVabmC5rP6r0Gjje+VRZz8v8joheJeMo/SC7miv2rRuPqs2K+SAz//E8jFmn4GtIeLbeWI6ttuKgjp5bdGjHo9DqNRCTW8R6Rw2g2dWr3NxA8kY0qXkoz7Kklao2R99Be+2yl9JMfE16bV/iq5Xb2SWILQvxF4fsIjWYqnkI+X/BUMqdAO5soW1l2NmNZ1Nq1CAcNuhv6ot/p9y/73+hNF2BnE/djhonvQzGGGd8TADubWI2ZXlS1H2WYAQho3GVpun/Z6XR7NM1eCi9tbCFsNna9WGzYvLV7BNAja4zI+75WKgVfhYgByH/tQ/0pkshkCDLrR33CDVl0O46TqUgiEUkljx1u4SPy8zB0HobNsNkMh89DhwDy2/+B81/zo2GVrjgTdgBnx+Dq/ea29v120644Y0PhGTmrk6tPV60W95hUXQCluaYm5SflaMQ9TNMgwPQH4Tt2ta7V1iv2xhkEuLG5g/ByOWk2p8slHHQDONsWC7pgM46bza5AzAqg2hGCk+FAMBgIkx7EIly1Iv5yrTl24ADORvF4mlZqtRD1cNES3uwbR7ql9bkhGYRBzbQDxNm0/J08h33JvVFJqRiAaiT9/oMMU2EqFQZRJICzSUpVe5ODIEwWcleBQE2pTPWuVnvvgJQtEFAkQFCQVCaTozQROAcAhQMk2aUomu6SZCAMkpErvL0eh50RkB7BgS0oCAM1+8zsijxgIi7zGRCI5Ha/kwtu+5NgIC7OUqmzx8NrQf8BLsIKubgyPJoAAAAASUVORK5CYII=", "el": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2AgMAAAAZqzdlAAAADFBMVEX////+/v8OX68NXq8hpzvEAAAAS0lEQVR42mP4//8/A/9/ZMDEgAHIFmKB0r83IMSgNn6hgvHECcEAP6Yf/9DIRtr6ERaqjKEYNtIoHvGEKv0A43+aeohl9fD3IxYhADJMO/QWo6yZAAAAAElFTkSuQmCC", "zh": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2CAMAAABTGy/EAAAA8FBMVEX//wD//AD/+wH+9QL+9AL+8wL+8QL+8AL+7QP94gX94QX94AX83Ab82gb81wf81Af80wf80gf7ywj7yQn7xAr6wgr6wQr6wAr6uQv6twz5sg35sgz4pg/4ow/4oQ/3mhD3lhH3lRH3kxL3kRL3kBL3jhL2jRP2iBP2hhT2hBT2gRT1ehb1dBf0bRj0ZhnzYRrzXxryWBvyVxvyVRzyUhzyURzyUB3yTB3xSh3xSR7xQx/xQh/xQR/xPh/wOCDwMyHvMCLvLiLvLCLvKSPvJyPvJiPvJSTvJCTvIyTuIiTuISTuICTuHyXuHiXuHSXuHCUc0TL4AAABIklEQVR42u3VWVPCMBAA4IUCCpWigqgg0nofHF4gRQsoiEpK9///GwsDQ6pPm2QYH7IPnc1k5ptNNk0AFQWsBQqUQC5eMyXQjWX4wlCPy1sA211RaG+1K58n59mpaEUdcPnhrXDXbHD44aygFqJPh0xI/+545bQ8JEMdgOjaENs7UKEsrVfYCMMIIWOWFJbd+24eJaxHSkXsKg7LiDuT1Xz3jLpHz1sLJ/PEz3+9k7s2zs+d/Fj6pzXnUDqQhdxQyf3t2z0ZsiFVx8Zm9Ezi0MIPImTu98Pv4IBfG7tIQfKOBnm1RVLz+PlDsJVctUHpxZGHJj4yJn1DTj08Fr6PIuFkk29KoAeIFV8VQKPq5a6qd635/15aDWlIQxrSkIY0JBk/Hx+MeVEYCGUAAAAASUVORK5CYII=", "ar": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2CAMAAABTGy/EAAABgFBMVEX////+/v78/f34+vn2+Pfz9/Tx9fPv9PHv9PDu9PDu8/Dr8e3q8Ozp8Ozo7+vn7url7ejj6+bi6+Xh6uTg6eTf6ePd5+Ha5t/Z5N3Y5N3W4trU4dnS4NfR39fO3dTM29LH2M7F1svC1cnB1MnA08e/08a90sW80cS70MO4zcC1zL6yyruwyLmvx7itxrarxbWqxLOow7KmwbGkwK+jv62hvqygvaucuqeauKWXt6OVtaKUtaCSs56OsJuMr5mJrZeGq5SFqpODqZKAp499pYx8pIt7o4p6ool4oYd1n4VznoNynYNwnIFumn9smX1ql3tpl3tnlnlmlXhllXdllHZkk3ZiknRfkHJdj3BZjGxXimpWiWpUiGhTiGdSh2ZQhWRPhGNLgmBIgF1Gf1xFflpCe1g/elU9eFQ7dlE6dlE4dU81c0wzcUsxcEkwb0gvbkcsbEQoakEmaEAmaD8kZz0hZTsgZDoeYzgcYTcbYTYbYDUaYDQZXzMYXjMXXjIWXTEft5+WAAACwElEQVR42u3V6U9aQRAA8IdcLYcgIijIaVEBlUsQeAjIIcgN5YZyyCECcsghV51/vdTEpEmTPtv6pc2bD5vdZPPLZCY7i8A7BYJDOIRDfwGNYLGcAiz/AHpwT6JZ07NrAmAuVYpT/7XLZt8sJcG7Sg76sOr1h3dTmL8ho1hb4L6xcV0AxnD1fjuU1J0ojqnEkqNMCehhyLZfqL0PqgEWNGpnpHRmjHqgh9RBNubcuGspq5o+Y0/d6lJcpN6SpyYbxWrhORY0uLHLhdJbmTERVdZbp1LDlyxr8MHj+ngRr3AKIoA0ZTdwElYGsaDHT1aphCmQo04YycYKg5vI1CJy50K05ymwexSw8AIbuaO5xY5ZI6mXgxyLzvIGgKdVrem9qT9U7eeTDLEMktbmUG8EskwAfu0b2l9XXOfOGzsFrz2EOJnzlLjHokVaXP5ClTusPnfiAiEd8lJMaGbiolc8CQkhEwhtUV5QgVsrgdwcs2U+UwSNdBUJWZiYaHIwIbu/67lisfkCX6cDaSfqViA0XWU0JjcYtqDfXuqrVHEJo83ChL5CxJqbZSwiMI+fZGE/cZuIrMNCBp3enzUBXOqi+oMLJib02BYbetebjkOoo5L9hZ4HTQZCU7Yo0Dd7PhuT4r4iawyJt7Gg+1zhhIPQgpwQpMiyQYKy65T7h4sVbMHqNOlI7/OFhIZvUtnBghKOFj0e8m6ddY+ohOwlqdzhI6qhOVTLParks0MPOrmMxnrPejUWVBMBSkL2I01NbGYj8MoA87T1rpuZNWiCPjg3aus76JWI237LGJm9vu3p1x+a0Fyt1/H37bJZX+KjFof+aWg86HQ63dFo9PRyjOd/E0pRqVTWFvVlEr0Ghc4V7uwqNT9/IL/KaJBwu3yBcCpdLN7Wa8V15FOpYEB7ZDzj09+hRlWFViMX4+3HIRz6H6BvYr7s7lbrPWwAAAAASUVORK5CYII=", "fa": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAAA2CAMAAABTGy/EAAABgFBMVEX//////v7//f3//Pz++vr+9vb7/fv2+PTt9+/n9Or98vL97+/86ur75eX74uLg8eTk7eLa79/N6dP74eH639/63Nzl1s2f1ayb1KiY0qaW0aT3yMj2v7/zr6/ypqaU0KKS0KGyv6CRz5+Pz52MzZuKzJmHy5eCyZOAyJF+x499xo57xo16xYt4xIl1w4d0w4ZzwoZywoVzwYVwwIJuwIFuv4Fsv4Bqvn1nvXtmvHplvHpiundduHJRs2dMsGNJr2BDrVwjn0DwmZnvlJTvkpLvj4/ui4vth4fuhITtgoLsgIDsfX3sfHzse3vre3vseXnrd3fqdnbrdXXrdHTrc3PrcnLqcXHqbm7pb2/qbGzpZ2fnXl7nWlrnWFjnVlbmVFTlT0/lSEjkQkLjPz/iPT3iOjriNzfhMzPhMTHhLy/gLi7gLCzgKirgKCjfJibfIyPfHx/eHR3eHBzdGxveGhreGRndFhbcFBTcERHcDw/cDg7cDAzbCQnbBwfbAwPaAACXhtIiAAAC/0lEQVR42u2TW08aURCAB4R64xLFjcB2gSAqKKAU5KaIdRFBQBC5rYDgoiAid1Fwxf3rPaAmpi9twJemTDLJni8zXybnzMLPLwqYiCaiieh/Fe1YrG6j3m0yGU02u8PuMG1vmVxG3YHVarbu2e3vYGvjYFjhsDt3B8BteGux2p32vSEAs1qsl8kNmyqZfFG6viGXOlfEWplMa9YsLy/LtHql1IGAXG5BFdJF6ZpetWJWiQ1S+ZZOpdYsSnV6zfqmbGEbVm0Gs2p136LV7Es3VS6bYW133aJc27eta1xqndpl0685dRblysGOVuMeVDiMq1aDRa08QC3uZb16b8+s+bFjBpiZBfgmBoCFQX5DYOYTEH+Ahc9g9qMc5ew0wPQA/CnmSAVxBGMHR8Q9jCcVXBFnPA8eIYTw2AEREcHH8ShKkjjAywtAQlRSjDFPH00EwCAREcZfsJFF2QK3IwLoMgBLbU4hM7Ko6xOyUwCPPQAeKzx+GtXDZwmc5QN0umgJWJxgeaM+PUNgLHqsJhoFZzHieeQVoEl+3w9QfwQI9Hmeq5Hv6DALua4Aah0QdC8heziyiFcW4q9ZTrXNzfUx4S1v9EXC4uBh05VWmiUhho2z2nNz4H1l+q9e4M+N97NhR7HiK1uivPjY//8UeHzA4f7F9AJ0q0L0sYRSghrm5z8B0dQb4Eo+AO+tZXgYpACtLB8BunRP0zd1mqbbKJsFmr4r/wbKdzRdaL6DxjU9bBkeBlkr0nSxRkPi/DQfj90Ez0KpUyqboYKJWDCXCJVCsWAqSWUyyUAiGrhMnlVC0XDyjMpkLwKJyGn+PFYMRsOpCGrJBhNn4Txc+LGch0xf+rze7/4QFT7JnEhyJEld+Q8Jhe+ECvnSJ5KMh8xd+o6OcH+AipxfHC/lSTKd8R8HcF8gFUtHvVgeaq3rXvmW6TXuW8WHSuu5U3u47pXKDFO/r1eblYdep9Yu9G7LL8+N+86ggnmsNt9amtWn606lyXSrjZsusF8UE9FENBH9Y6JfAJLEK7jPbzgAAAAASUVORK5CYII=" };
    const installed = /* @__PURE__ */ Symbol.for("engellektuel.flagPicker.sync");
    if (select[installed]) return select[installed];
    if (!select.parentNode || !select.options.length) return () => {
    };
    const doc = select.ownerDocument;
    const nativeControl = select.closest("label, .language-control") || select;
    const wrapper = doc.createElement("span");
    wrapper.className = "eng-flag-picker";
    const node = (tag, className, parent) => {
      const element = doc.createElement(tag);
      element.className = className;
      parent.appendChild(element);
      return element;
    };
    const trigger = node("button", "eng-flag-trigger", wrapper);
    trigger.type = "button";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    const flag = node("img", "eng-flag-image", trigger);
    flag.alt = "";
    const arrow = node("span", "eng-flag-caret", trigger);
    arrow.setAttribute("aria-hidden", "true");
    const baseCode = (value) => String(value || "").toLowerCase().split(/[-_]/)[0];
    const activeOption = () => select.options[select.selectedIndex] || select.options[0];
    function syncTrigger() {
      var _a3, _b2;
      const selected = activeOption();
      const effective = ENG_FLAG_IMAGES[baseCode(selected.value)] ? baseCode(selected.value) : baseCode(((_a3 = options.getLanguage) == null ? void 0 : _a3.call(options)) || doc.documentElement.lang);
      const chosen = Array.from(select.options).find((option) => baseCode(option.value) === effective);
      const effectiveText = (chosen == null ? void 0 : chosen.label) || selected.label;
      const label = ((_b2 = options.getLabel) == null ? void 0 : _b2.call(options)) || select.getAttribute("aria-label") || "Language";
      const description = [label, effectiveText];
      if (selected !== chosen && selected.label !== effectiveText) description.push(selected.label);
      trigger.setAttribute("aria-label", description.join(" \xB7 "));
      trigger.title = description.join(" \xB7 ");
      trigger.disabled = select.disabled;
      flag.dataset.flag = effective;
      flag.src = ENG_FLAG_IMAGES[effective] || ENG_FLAG_IMAGES.en;
      return { selected, label };
    }
    function install(sync2) {
      select.addEventListener("change", sync2);
      nativeControl.after(wrapper);
      nativeControl.hidden = true;
      nativeControl.classList.add("eng-flag-native");
      select.hidden = true;
      select[installed] = sync2;
      sync2();
      return sync2;
    }
    if (options.sheet) {
      return install(attachLanguageSheet(select, trigger, options.sheet, ENG_FLAG_IMAGES, syncTrigger));
    }
    const menu = node("span", "eng-flag-menu", wrapper);
    menu.id = "eng-flag-menu-" + (((_b = (_a2 = doc.defaultView.crypto) == null ? void 0 : _a2.randomUUID) == null ? void 0 : _b.call(_a2)) || Math.random().toString(36).slice(2));
    menu.setAttribute("role", "listbox");
    menu.hidden = true;
    trigger.setAttribute("aria-controls", menu.id);
    const usesPopover = typeof menu.showPopover === "function";
    if (usesPopover) menu.setAttribute("popover", "auto");
    let open = false;
    let rows = [];
    let typeBuffer = "";
    let typedAt = 0;
    function sync() {
      const { selected, label } = syncTrigger();
      menu.setAttribute("aria-label", label);
      if (open) {
        for (const row of rows) {
          row.button.setAttribute("aria-selected", String(row.option === selected));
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
      trigger.setAttribute("aria-expanded", "false");
      doc.removeEventListener("pointerdown", watchOutside, true);
      if (restore) trigger.focus({ preventScroll: true });
    }
    function close(restore) {
      if (!open) return;
      if (usesPopover && menu.matches(":popover-open")) menu.hidePopover();
      hideState(restore);
    }
    function pick(option) {
      var _a3;
      close(true);
      if (select.value === option.value) {
        (_a3 = options.onReselect) == null ? void 0 : _a3.call(options, option);
        return;
      }
      select.value = option.value;
      select.dispatchEvent(new Event("input", { bubbles: true }));
      select.dispatchEvent(new Event("change", { bubbles: true }));
      sync();
    }
    function focusRow(row) {
      if (!row) return;
      row.button.focus({ preventScroll: true });
      row.button.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    function show(last) {
      if (open) return;
      menu.replaceChildren();
      rows = [];
      for (const option of select.options) {
        if (option.hidden || option.disabled) continue;
        const button = node("button", "eng-flag-option", menu);
        button.type = "button";
        button.tabIndex = -1;
        button.setAttribute("role", "option");
        const code = baseCode(option.value);
        if (Object.hasOwn(ENG_FLAG_IMAGES, code)) {
          const icon = node("img", "eng-flag-image", button);
          icon.alt = "";
          icon.dataset.flag = code;
          icon.src = ENG_FLAG_IMAGES[code];
        } else {
          const marker = node("span", "eng-flag-auto", button);
          marker.setAttribute("aria-hidden", "true");
          marker.textContent = "\u21BB";
        }
        const text = node("bdi", "eng-flag-name", button);
        if (option.lang || ENG_FLAG_IMAGES[code]) text.lang = option.lang || code;
        rows.push({ option, button, text });
        button.addEventListener("click", () => pick(option));
      }
      open = true;
      sync();
      menu.hidden = false;
      if (usesPopover) menu.showPopover();
      trigger.setAttribute("aria-expanded", "true");
      doc.addEventListener("pointerdown", watchOutside, true);
      typeBuffer = "";
      focusRow(last ? rows[rows.length - 1] : rows.find((row) => row.option === activeOption()) || rows[0]);
    }
    trigger.addEventListener("click", () => open ? close(true) : show(false));
    trigger.addEventListener("keydown", (event) => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      show(event.key === "End" || event.key === "ArrowUp");
    });
    menu.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close(true);
        return;
      }
      if (event.key === "Tab") {
        close(true);
        return;
      }
      const index = rows.findIndex((row) => row.button === event.target);
      if (index < 0) return;
      let next;
      if (event.key === "Home") next = 0;
      else if (event.key === "End") next = rows.length - 1;
      else if (event.key === "ArrowDown") next = (index + 1) % rows.length;
      else if (event.key === "ArrowUp") next = (index + rows.length - 1) % rows.length;
      else if (event.key.length === 1 && event.key !== " " && !event.altKey && !event.ctrlKey && !event.metaKey) {
        const now = Date.now();
        typeBuffer = (now - typedAt > 650 ? "" : typeBuffer) + event.key.toLocaleLowerCase();
        typedAt = now;
        for (let step = 1; step <= rows.length; step++) {
          const candidate = (index + step) % rows.length;
          if (rows[candidate].option.label.toLocaleLowerCase().startsWith(typeBuffer)) {
            next = candidate;
            break;
          }
        }
      }
      if (next !== void 0) {
        event.preventDefault();
        event.stopPropagation();
        focusRow(rows[next]);
      }
    });
    menu.addEventListener("toggle", (event) => {
      if (event.newState === "closed" && open && !menu.matches(":popover-open")) hideState(false);
    });
    wrapper.addEventListener("focusout", (event) => {
      if (open && event.relatedTarget && !wrapper.contains(event.relatedTarget)) close(false);
    });
    return install(sync);
  }
  function attachLanguageSheet(select, trigger, view, flags, syncTrigger) {
    const { panel, sheet, title, hint, closeButton, choices, background } = view;
    trigger.removeAttribute("aria-haspopup");
    trigger.setAttribute("aria-controls", sheet.id);
    const rows = [];
    let parentScroll = 0;
    for (const option of select.options) {
      if (option.hidden || option.disabled) continue;
      const button = document.createElement("button");
      button.className = "language-choice";
      button.type = "button";
      button.dataset.value = option.value;
      let marker;
      if (Object.hasOwn(flags, option.value)) {
        marker = document.createElement("img");
        marker.className = "eng-flag-image";
        marker.alt = "";
        marker.dataset.flag = option.value;
        marker.src = flags[option.value];
      } else {
        marker = document.createElement("span");
        marker.className = "language-auto";
        marker.setAttribute("aria-hidden", "true");
        marker.textContent = "\u21BB";
      }
      const name = document.createElement("bdi");
      name.className = "eng-flag-name";
      if (option.lang) name.lang = option.lang;
      const dot = document.createElement("span");
      dot.className = "language-choice-dot";
      dot.setAttribute("aria-hidden", "true");
      button.append(marker, name, dot);
      choices.append(button);
      rows.push({ button, option, name, dot });
      button.addEventListener("click", () => {
        closeSheet(true);
        if (select.value === option.value) return;
        select.value = option.value;
        select.dispatchEvent(new Event("input", { bubbles: true }));
        select.dispatchEvent(new Event("change", { bubbles: true }));
      });
    }
    function sync() {
      const { selected } = syncTrigger();
      title.textContent = view.titleText();
      hint.textContent = view.hintText();
      closeButton.setAttribute("aria-label", view.closeText());
      rows.forEach(({ button, option, name, dot }) => {
        name.textContent = option.label;
        button.setAttribute("aria-pressed", String(option === selected));
        dot.hidden = option !== selected;
      });
    }
    function openSheet() {
      if (!sheet.hidden) return;
      parentScroll = panel.scrollTop;
      background.forEach((item) => {
        item.hidden = true;
      });
      sheet.hidden = false;
      panel.scrollTop = 0;
      panel.setAttribute("aria-labelledby", title.id);
      panel.removeAttribute("aria-describedby");
      trigger.setAttribute("aria-expanded", "true");
      sync();
      const active = rows.find((row) => row.option.selected) || rows[0];
      const target = (active == null ? void 0 : active.button) || closeButton;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    function closeSheet(restore) {
      if (sheet.hidden) return false;
      sheet.hidden = true;
      background.forEach((item) => {
        item.hidden = false;
      });
      panel.setAttribute("aria-labelledby", view.panelTitle.id);
      panel.setAttribute("aria-describedby", view.panelHint.id);
      trigger.setAttribute("aria-expanded", "false");
      panel.scrollTop = parentScroll;
      if (restore) trigger.focus({ preventScroll: true });
      return true;
    }
    trigger.addEventListener("click", openSheet);
    trigger.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        openSheet();
      }
    });
    closeButton.addEventListener("click", () => closeSheet(true));
    sheet.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeSheet(true);
        return;
      }
      const index = rows.findIndex((row) => row.button === event.target);
      if (index < 0) return;
      let next;
      if (event.key === "ArrowDown") next = (index + 1) % rows.length;
      else if (event.key === "ArrowUp") next = (index - 1 + rows.length) % rows.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = rows.length - 1;
      else return;
      event.preventDefault();
      rows[next].button.focus();
    });
    sync.closeSheet = closeSheet;
    return sync;
  }
  const translations = {
    es: { title: "Preferencias de cookies", bannerTitle: "Uso de cookies", preferenceTitle: "Mis preferencias", intro: "Las cookies necesarias permiten que el sitio funcione. Puedes elegir qu\xE9 otras categor\xEDas aceptar.", memberDisclosure: "Si has iniciado sesi\xF3n, el titular del sitio puede ver tu elecci\xF3n junto con tu nombre de usuario.", accept: "Aceptar todas", reject: "Rechazar todas", choose: "Personalizar", necessary: "Las cookies necesarias siempre est\xE1n activas. Activa las categor\xEDas que quieras y guarda tus preferencias.", on: "S\xED", off: "No", alwaysActive: "Siempre activas", essential: "Necesarias", essentialHelp: "Permiten funciones b\xE1sicas como iniciar sesi\xF3n.", functional: "Preferencias del sitio", functionalHelp: "Recuerdan tus ajustes, como el idioma.", analytics: "Estad\xEDsticas de visitas", analyticsHelp: "Cuentan las visitas a las p\xE1ginas.", performance: "Rendimiento", performanceHelp: "Miden los tiempos de carga.", marketing: "Publicidad personalizada", marketingHelp: "Adaptan los anuncios a tus intereses.", save: "Guardar preferencias", close: "Cerrar", privacy: "Pol\xEDtica de cookies", language: "Idioma", auto: "Autom\xE1tico", saved: "Preferencias guardadas.", pending: "Pendiente de env\xEDo.", retry: "Reintentar", failed: "No se pudo guardar en el servidor." },
    tr: {
      title: "\xC7erez tercihlerim",
      bannerTitle: "\xC7erez tercihleri",
      preferenceTitle: "\xC7erez tercihlerim",
      intro: "Zorunlu \xE7erezler sitenin \xE7al\u0131\u015Fmas\u0131n\u0131 sa\u011Flar. Bu sayfada kullan\u0131lan di\u011Fer \xE7erezleri \xD6zelle\u015Ftir b\xF6l\xFCm\xFCnden se\xE7ebilirsiniz.",
      memberDisclosure: "\xDCye giri\u015Fi yapt\u0131ysan\u0131z site sahibi, bu se\xE7imi kullan\u0131c\u0131 ad\u0131n\u0131zla birlikte g\xF6rebilir.",
      accept: "T\xFCm\xFCn\xFC kabul et",
      reject: "T\xFCm\xFCn\xFC reddet",
      choose: "\xD6zelle\u015Ftir",
      necessary: "\u0130zin vermek istedi\u011Finiz se\xE7enekleri a\xE7\u0131n ve se\xE7iminizi kaydedin.",
      on: "A\xE7\u0131k",
      off: "Kapal\u0131",
      example: "\xD6rnek",
      alwaysActive: "Her zaman a\xE7\u0131k",
      essential: "Zorunlu \xE7erezler",
      essentialHelp: "Sitede oturum a\xE7ma gibi temel i\u015Flevlerin \xE7al\u0131\u015Fmas\u0131na yard\u0131mc\u0131 olur.",
      essentialDetail: "\xD6rne\u011Fin, siteye giri\u015F yapt\u0131\u011F\u0131n\u0131zda oturumunuzun a\xE7\u0131k kalmas\u0131na yard\u0131mc\u0131 olabilir.",
      functional: "Site tercihlerim",
      functionalHelp: "Ayarlar\u0131n\u0131z\u0131 bir sonraki ziyaretiniz i\xE7in hat\u0131rlar.",
      functionalDetail: "\xD6rne\u011Fin, sonraki ziyaretinizde site se\xE7ti\u011Finiz dilde a\xE7\u0131labilir.",
      analytics: "Ziyaret istatistikleri",
      analyticsHelp: "Hangi sayfan\u0131n ka\xE7 kez a\xE7\u0131ld\u0131\u011F\u0131n\u0131 sayar.",
      analyticsDetail: "\xD6rne\u011Fin, site sahibi en \xE7ok hangi yaz\u0131lar\u0131n okundu\u011Funu g\xF6rebilir.",
      performance: "Sayfa h\u0131z\u0131",
      performanceHelp: "Sayfalar\u0131n ne kadar s\xFCrede a\xE7\u0131ld\u0131\u011F\u0131n\u0131 \xF6l\xE7er.",
      performanceDetail: "Bu \xF6l\xE7\xFCmler, yava\u015F a\xE7\u0131lan sayfalar\u0131 bulmaya yard\u0131mc\u0131 olabilir.",
      marketing: "Ki\u015Fiselle\u015Ftirilmi\u015F reklamlar",
      marketingHelp: "G\xF6rd\xFC\u011F\xFCn\xFCz reklamlar\u0131 ilgi alanlar\u0131n\u0131za g\xF6re se\xE7mek i\xE7in kullan\u0131l\u0131r.",
      marketingDetail: "\xD6rne\u011Fin, inceledi\u011Finiz bir \xFCr\xFCne benzer \xFCr\xFCnlerin reklamlar\u0131n\u0131 g\xF6rebilirsiniz.",
      poweredBy: "{brand} taraf\u0131ndan sunulur",
      save: "Se\xE7imlerimi kaydet",
      close: "Kapat",
      privacy: "\xC7erez Politikas\u0131",
      language: "Dil",
      auto: "Cihaz Dili (Otomatik)",
      saved: "Tercihiniz kaydedildi.",
      pending: "Se\xE7iminiz bu cihazda ge\xE7erli. Kay\u0131t sunucuya iletilmeyi bekliyor.",
      retry: "Yeniden dene",
      failed: "Tercihiniz bu taray\u0131c\u0131da uygulan\u0131yor. Sunucu kayd\u0131 tamamlanamad\u0131."
    },
    en: {
      title: "My cookie preferences",
      bannerTitle: "How this site uses cookies",
      preferenceTitle: "My cookie preferences",
      intro: "With your permission, this site can remember your settings, count visits, measure loading times or show ads based on your interests. You can choose which uses to allow and change your mind at any time.",
      memberDisclosure: "If you are signed in, the site owner can see this choice alongside your username.",
      accept: "Allow all",
      reject: "Reject optional cookies",
      choose: "Choose what to allow",
      necessary: "Essential cookies are always on. Optional categories start off on your first visit. Turn on the ones you want, then select \u201CSave my choices\u201D.",
      on: "On",
      off: "Off",
      example: "Example",
      alwaysActive: "Always on",
      essential: "Essential cookies",
      essentialHelp: "Help basic features work, such as signing in.",
      essentialDetail: "For example, they can keep you signed in as you move between pages.",
      functional: "Site preferences",
      functionalHelp: "Remember your settings for your next visit.",
      functionalDetail: "For example, the site can open in your chosen language the next time you visit.",
      analytics: "Visit statistics",
      analyticsHelp: "Count how many times people open each page.",
      analyticsDetail: "For example, the site owner can see which articles get the most visits.",
      performance: "Page speed",
      performanceHelp: "Measure how long pages take to load.",
      performanceDetail: "These measurements can help identify pages that load slowly.",
      marketing: "Ads based on my interests",
      marketingHelp: "Use your interests to choose which ads to show you.",
      marketingDetail: "For example, you might see ads for products similar to ones you viewed.",
      poweredBy: "Powered by {brand}",
      save: "Save my choices",
      close: "Close",
      privacy: "Cookie notice",
      language: "Language",
      auto: "Device language (automatic)",
      saved: "Your choices have been saved.",
      pending: "Your choices apply on this device. Your record is waiting to be sent.",
      retry: "Try again",
      failed: "Your choices apply in this browser. The server could not save the record."
    },
    ru: {
      title: "\u041C\u043E\u0438 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0444\u0430\u0439\u043B\u043E\u0432 cookie",
      bannerTitle: "\u041A\u0430\u043A \u044D\u0442\u043E\u0442 \u0441\u0430\u0439\u0442 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442 \u0444\u0430\u0439\u043B\u044B cookie",
      preferenceTitle: "\u041C\u043E\u0438 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0444\u0430\u0439\u043B\u043E\u0432 cookie",
      intro: "\u0421 \u0432\u0430\u0448\u0435\u0433\u043E \u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u0438\u044F \u0441\u0430\u0439\u0442 \u043C\u043E\u0436\u0435\u0442 \u0437\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438, \u0441\u0447\u0438\u0442\u0430\u0442\u044C \u043F\u043E\u0441\u0435\u0449\u0435\u043D\u0438\u044F, \u0438\u0437\u043C\u0435\u0440\u044F\u0442\u044C \u0432\u0440\u0435\u043C\u044F \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438 \u0441\u0442\u0440\u0430\u043D\u0438\u0446 \u0438 \u043F\u043E\u0434\u0431\u0438\u0440\u0430\u0442\u044C \u0440\u0435\u043A\u043B\u0430\u043C\u0443 \u043F\u043E \u0438\u043D\u0442\u0435\u0440\u0435\u0441\u0430\u043C. \u0412\u044B \u043C\u043E\u0436\u0435\u0442\u0435 \u0432\u044B\u0431\u0440\u0430\u0442\u044C \u0446\u0435\u043B\u0438 \u043F\u043E \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u0438 \u0438 \u0438\u0437\u043C\u0435\u043D\u0438\u0442\u044C \u0440\u0435\u0448\u0435\u043D\u0438\u0435 \u0432 \u043B\u044E\u0431\u043E\u0439 \u043C\u043E\u043C\u0435\u043D\u0442.",
      memberDisclosure: "\u0415\u0441\u043B\u0438 \u0432\u044B \u0432\u043E\u0448\u043B\u0438 \u0432 \u0441\u0432\u043E\u0439 \u0430\u043A\u043A\u0430\u0443\u043D\u0442, \u0432\u043B\u0430\u0434\u0435\u043B\u0435\u0446 \u0441\u0430\u0439\u0442\u0430 \u0441\u043C\u043E\u0436\u0435\u0442 \u0443\u0432\u0438\u0434\u0435\u0442\u044C \u0432\u0430\u0448 \u0432\u044B\u0431\u043E\u0440 \u0432\u043C\u0435\u0441\u0442\u0435 \u0441 \u0432\u0430\u0448\u0438\u043C \u0438\u043C\u0435\u043D\u0435\u043C \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F.",
      accept: "\u0420\u0430\u0437\u0440\u0435\u0448\u0438\u0442\u044C \u0432\u0441\u0435",
      reject: "\u041E\u0442\u043A\u043B\u043E\u043D\u0438\u0442\u044C \u043D\u0435\u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0435 cookie",
      choose: "\u0412\u044B\u0431\u0440\u0430\u0442\u044C, \u0447\u0442\u043E \u0440\u0430\u0437\u0440\u0435\u0448\u0438\u0442\u044C",
      necessary: "\u041E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0435 cookie \u0432\u0441\u0435\u0433\u0434\u0430 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u044B. \u041F\u0440\u0438 \u043F\u0435\u0440\u0432\u043E\u043C \u043F\u043E\u0441\u0435\u0449\u0435\u043D\u0438\u0438 \u043D\u0435\u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0435 \u043A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u0438 \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D\u044B. \u0412\u043A\u043B\u044E\u0447\u0438\u0442\u0435 \u043D\u0443\u0436\u043D\u044B\u0435 \u0438 \u043D\u0430\u0436\u043C\u0438\u0442\u0435 \xAB\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043C\u043E\u0439 \u0432\u044B\u0431\u043E\u0440\xBB.",
      on: "\u0412\u043A\u043B\u044E\u0447\u0435\u043D\u043E",
      off: "\u0412\u044B\u043A\u043B\u044E\u0447\u0435\u043D\u043E",
      example: "\u041F\u0440\u0438\u043C\u0435\u0440",
      alwaysActive: "\u0412\u0441\u0435\u0433\u0434\u0430 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u044B",
      essential: "\u041D\u0435\u043E\u0431\u0445\u043E\u0434\u0438\u043C\u044B\u0435 \u0444\u0430\u0439\u043B\u044B cookie",
      essentialHelp: "\u041D\u0443\u0436\u043D\u044B \u0434\u043B\u044F \u043E\u0441\u043D\u043E\u0432\u043D\u044B\u0445 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439 \u043D\u0430 \u0441\u0430\u0439\u0442\u0435, \u043D\u0430\u043F\u0440\u0438\u043C\u0435\u0440 \u0434\u043B\u044F \u0432\u0445\u043E\u0434\u0430 \u0432 \u0430\u043A\u043A\u0430\u0443\u043D\u0442.",
      essentialDetail: "\u041D\u0430\u043F\u0440\u0438\u043C\u0435\u0440, \u043F\u043E\u043C\u043E\u0433\u0430\u044E\u0442 \u043E\u0441\u0442\u0430\u0432\u0430\u0442\u044C\u0441\u044F \u0432 \u0443\u0447\u0451\u0442\u043D\u043E\u0439 \u0437\u0430\u043F\u0438\u0441\u0438 \u043F\u0440\u0438 \u043F\u0435\u0440\u0435\u0445\u043E\u0434\u0435 \u043C\u0435\u0436\u0434\u0443 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0430\u043C\u0438.",
      functional: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0441\u0430\u0439\u0442\u0430",
      functionalHelp: "\u0421\u043E\u0445\u0440\u0430\u043D\u044F\u044E\u0442 \u0432\u0430\u0448\u0438 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0434\u043E \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0433\u043E \u043F\u043E\u0441\u0435\u0449\u0435\u043D\u0438\u044F.",
      functionalDetail: "\u041D\u0430\u043F\u0440\u0438\u043C\u0435\u0440, \u043F\u0440\u0438 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u043C \u043F\u043E\u0441\u0435\u0449\u0435\u043D\u0438\u0438 \u0441\u0430\u0439\u0442 \u043C\u043E\u0436\u0435\u0442 \u043E\u0442\u043A\u0440\u044B\u0442\u044C\u0441\u044F \u043D\u0430 \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u043E\u043C \u0432\u0430\u043C\u0438 \u044F\u0437\u044B\u043A\u0435.",
      analytics: "\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430 \u043F\u043E\u0441\u0435\u0449\u0435\u043D\u0438\u0439",
      analyticsHelp: "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u0442, \u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0440\u0430\u0437 \u043E\u0442\u043A\u0440\u044B\u0432\u0430\u043B\u0438 \u043A\u0430\u0436\u0434\u0443\u044E \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0443.",
      analyticsDetail: "\u041D\u0430\u043F\u0440\u0438\u043C\u0435\u0440, \u0432\u043B\u0430\u0434\u0435\u043B\u0435\u0446 \u0441\u0430\u0439\u0442\u0430 \u043C\u043E\u0436\u0435\u0442 \u0443\u0437\u043D\u0430\u0442\u044C, \u043A\u0430\u043A\u0438\u0435 \u0441\u0442\u0430\u0442\u044C\u0438 \u0447\u0438\u0442\u0430\u044E\u0442 \u0447\u0430\u0449\u0435 \u0432\u0441\u0435\u0433\u043E.",
      performance: "\u0421\u043A\u043E\u0440\u043E\u0441\u0442\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438 \u0441\u0442\u0440\u0430\u043D\u0438\u0446",
      performanceHelp: "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u0442, \u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0432\u0440\u0435\u043C\u0435\u043D\u0438 \u0437\u0430\u043D\u0438\u043C\u0430\u0435\u0442 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0441\u0442\u0440\u0430\u043D\u0438\u0446.",
      performanceDetail: "\u0422\u0430\u043A\u0438\u0435 \u0438\u0437\u043C\u0435\u0440\u0435\u043D\u0438\u044F \u043F\u043E\u043C\u043E\u0433\u0430\u044E\u0442 \u043D\u0430\u0445\u043E\u0434\u0438\u0442\u044C \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u044B, \u043A\u043E\u0442\u043E\u0440\u044B\u0435 \u0437\u0430\u0433\u0440\u0443\u0436\u0430\u044E\u0442\u0441\u044F \u043C\u0435\u0434\u043B\u0435\u043D\u043D\u043E.",
      marketing: "\u0420\u0435\u043A\u043B\u0430\u043C\u0430 \u043F\u043E \u0438\u043D\u0442\u0435\u0440\u0435\u0441\u0430\u043C",
      marketingHelp: "\u041F\u043E\u0437\u0432\u043E\u043B\u044F\u0435\u0442 \u043F\u043E\u0434\u0431\u0438\u0440\u0430\u0442\u044C \u0440\u0435\u043A\u043B\u0430\u043C\u0443 \u0441 \u0443\u0447\u0451\u0442\u043E\u043C \u0432\u0430\u0448\u0438\u0445 \u0438\u043D\u0442\u0435\u0440\u0435\u0441\u043E\u0432.",
      marketingDetail: "\u041D\u0430\u043F\u0440\u0438\u043C\u0435\u0440, \u0432\u044B \u043C\u043E\u0436\u0435\u0442\u0435 \u0443\u0432\u0438\u0434\u0435\u0442\u044C \u0440\u0435\u043A\u043B\u0430\u043C\u0443 \u0442\u043E\u0432\u0430\u0440\u043E\u0432, \u043F\u043E\u0445\u043E\u0436\u0438\u0445 \u043D\u0430 \u0442\u0435, \u0447\u0442\u043E \u0432\u044B \u0441\u043C\u043E\u0442\u0440\u0435\u043B\u0438.",
      poweredBy: "\u0421\u0435\u0440\u0432\u0438\u0441 {brand}",
      save: "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043C\u043E\u0439 \u0432\u044B\u0431\u043E\u0440",
      close: "\u0417\u0430\u043A\u0440\u044B\u0442\u044C",
      privacy: "\u0418\u043D\u0444\u043E\u0440\u043C\u0430\u0446\u0438\u044F \u043E \u0444\u0430\u0439\u043B\u0430\u0445 cookie",
      language: "\u042F\u0437\u044B\u043A",
      auto: "\u042F\u0437\u044B\u043A \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u0430 (\u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438)",
      saved: "\u0412\u0430\u0448 \u0432\u044B\u0431\u043E\u0440 \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D.",
      pending: "\u0412\u0430\u0448 \u0432\u044B\u0431\u043E\u0440 \u0434\u0435\u0439\u0441\u0442\u0432\u0443\u0435\u0442 \u043D\u0430 \u044D\u0442\u043E\u043C \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u0435. \u0417\u0430\u043F\u0438\u0441\u044C \u043E\u0436\u0438\u0434\u0430\u0435\u0442 \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0438.",
      retry: "\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C",
      failed: "\u0412\u0430\u0448 \u0432\u044B\u0431\u043E\u0440 \u0434\u0435\u0439\u0441\u0442\u0432\u0443\u0435\u0442 \u0432 \u044D\u0442\u043E\u043C \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0435. \u0421\u0435\u0440\u0432\u0435\u0440\u0443 \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0437\u0430\u043F\u0438\u0441\u044C."
    },
    de: {
      title: "Meine Cookie-Einstellungen",
      bannerTitle: "So verwendet diese Website Cookies",
      preferenceTitle: "Meine Cookie-Einstellungen",
      intro: "Mit Ihrer Erlaubnis kann diese Website Einstellungen speichern, Besuche z\xE4hlen, Ladezeiten messen oder Werbung nach Ihren Interessen ausw\xE4hlen. Sie entscheiden f\xFCr jeden Zweck einzeln und k\xF6nnen Ihre Auswahl jederzeit \xE4ndern.",
      memberDisclosure: "Wenn Sie angemeldet sind, kann der Websitebetreiber diese Auswahl zusammen mit Ihrem Benutzernamen sehen.",
      accept: "Alle erlauben",
      reject: "Optionale Cookies ablehnen",
      choose: "Cookies selbst ausw\xE4hlen",
      necessary: "Erforderliche Cookies sind immer aktiv. Beim ersten Besuch sind die optionalen Kategorien ausgeschaltet. Aktivieren Sie die gew\xFCnschten Kategorien und w\xE4hlen Sie \u201EMeine Auswahl speichern\u201C.",
      on: "Ein",
      off: "Aus",
      example: "Beispiel",
      alwaysActive: "Immer aktiv",
      essential: "Notwendige Cookies",
      essentialHelp: "Erm\xF6glichen grundlegende Funktionen wie die Anmeldung.",
      essentialDetail: "Sie k\xF6nnen zum Beispiel daf\xFCr sorgen, dass Sie beim Wechsel zwischen Seiten angemeldet bleiben.",
      functional: "Website-Einstellungen",
      functionalHelp: "Speichern Ihre Einstellungen f\xFCr den n\xE4chsten Besuch.",
      functionalDetail: "So kann die Website beim n\xE4chsten Besuch in der von Ihnen gew\xE4hlten Sprache erscheinen.",
      analytics: "Besuchsstatistik",
      analyticsHelp: "Zeigt, wie oft einzelne Seiten aufgerufen werden.",
      analyticsDetail: "So l\xE4sst sich etwa erkennen, welche Artikel besonders h\xE4ufig gelesen werden.",
      performance: "Ladezeiten",
      performanceHelp: "Zeigen, wie lange Seiten zum Laden brauchen.",
      performanceDetail: "Diese Messungen helfen dabei, langsam ladende Seiten zu erkennen.",
      marketing: "Werbung nach Interessen",
      marketingHelp: "Erlaubt die Auswahl von Werbung, die zu Ihren Interessen passt.",
      marketingDetail: "Sie sehen zum Beispiel Werbung f\xFCr \xE4hnliche Produkte wie die, die Sie sich angesehen haben.",
      poweredBy: "Bereitgestellt von {brand}",
      save: "Meine Auswahl speichern",
      close: "Schlie\xDFen",
      privacy: "Cookie-Hinweise",
      language: "Sprache",
      auto: "Ger\xE4tesprache (automatisch)",
      saved: "Ihre Auswahl wurde gespeichert.",
      pending: "Ihre Auswahl gilt auf diesem Ger\xE4t. Der Nachweis wird noch \xFCbermittelt.",
      retry: "Erneut versuchen",
      failed: "Ihre Auswahl gilt in diesem Browser. Der Server konnte den Nachweis nicht speichern."
    },
    fr: {
      title: "Mes pr\xE9f\xE9rences de cookies",
      bannerTitle: "Les cookies sur ce site",
      preferenceTitle: "Mes pr\xE9f\xE9rences de cookies",
      intro: "Avec votre accord, ce site peut retenir vos r\xE9glages, compter les visites, mesurer le temps de chargement des pages ou choisir des publicit\xE9s selon vos centres d\u2019int\xE9r\xEAt. Vous pouvez choisir chaque usage s\xE9par\xE9ment et changer d\u2019avis \xE0 tout moment.",
      memberDisclosure: "Si vous \xEAtes connect\xE9 \xE0 votre compte, le propri\xE9taire du site peut voir ce choix ainsi que votre nom d\u2019utilisateur.",
      accept: "Tout autoriser",
      reject: "Refuser les cookies facultatifs",
      choose: "Choisir mes cookies",
      necessary: "Les cookies n\xE9cessaires sont toujours actifs. Les cat\xE9gories facultatives sont d\xE9sactiv\xE9es \xE0 la premi\xE8re visite. Activez celles qui vous conviennent, puis s\xE9lectionnez \xAB Enregistrer mes choix \xBB.",
      on: "Activ\xE9",
      off: "D\xE9sactiv\xE9",
      example: "Exemple",
      alwaysActive: "Toujours actifs",
      essential: "Cookies indispensables",
      essentialHelp: "Assurent des fonctions de base comme la connexion \xE0 votre compte.",
      essentialDetail: "Ils peuvent par exemple maintenir votre session ouverte quand vous passez d\u2019une page \xE0 l\u2019autre.",
      functional: "Pr\xE9f\xE9rences du site",
      functionalHelp: "Gardent vos r\xE9glages en m\xE9moire pour votre prochaine visite.",
      functionalDetail: "Par exemple, le site peut s\u2019ouvrir dans votre langue \xE0 votre prochaine visite.",
      analytics: "Statistiques de visite",
      analyticsHelp: "Indiquent combien de fois chaque page est consult\xE9e.",
      analyticsDetail: "Le responsable du site peut ainsi savoir quels articles sont les plus lus.",
      performance: "Vitesse de chargement",
      performanceHelp: "Mesure le temps n\xE9cessaire pour afficher les pages.",
      performanceDetail: "Ces mesures peuvent aider \xE0 rep\xE9rer les pages lentes \xE0 s\u2019afficher.",
      marketing: "Publicit\xE9s selon mes centres d\u2019int\xE9r\xEAt",
      marketingHelp: "Permettent de choisir les publicit\xE9s en fonction de vos centres d\u2019int\xE9r\xEAt.",
      marketingDetail: "Vous pourriez par exemple voir une publicit\xE9 pour un produit similaire \xE0 celui que vous avez consult\xE9.",
      poweredBy: "Propos\xE9 par {brand}",
      save: "Enregistrer mes choix",
      close: "Fermer",
      privacy: "Informations sur les cookies",
      language: "Langue",
      auto: "Langue de l\u2019appareil (automatique)",
      saved: "Vos choix ont \xE9t\xE9 enregistr\xE9s.",
      pending: "Vos choix s\u2019appliquent sur cet appareil. Leur enregistrement est en attente d\u2019envoi.",
      retry: "R\xE9essayer",
      failed: "Vos choix s\u2019appliquent dans ce navigateur. Le serveur n\u2019a pas pu les enregistrer."
    },
    el: {
      title: "\u039F\u03B9 \u03C0\u03C1\u03BF\u03C4\u03B9\u03BC\u03AE\u03C3\u03B5\u03B9\u03C2 \u03BC\u03BF\u03C5 \u03B3\u03B9\u03B1 \u03C4\u03B1 cookie",
      bannerTitle: "\u03A0\u03CE\u03C2 \u03C7\u03C1\u03B7\u03C3\u03B9\u03BC\u03BF\u03C0\u03BF\u03B9\u03BF\u03CD\u03BC\u03B5 \u03C4\u03B1 cookie",
      preferenceTitle: "\u039F\u03B9 \u03C0\u03C1\u03BF\u03C4\u03B9\u03BC\u03AE\u03C3\u03B5\u03B9\u03C2 \u03BC\u03BF\u03C5 \u03B3\u03B9\u03B1 \u03C4\u03B1 cookie",
      intro: "\u039C\u03B5 \u03C4\u03B7\u03BD \u03AC\u03B4\u03B5\u03B9\u03AC \u03C3\u03B1\u03C2, \u03BF \u03B9\u03C3\u03C4\u03CC\u03C4\u03BF\u03C0\u03BF\u03C2 \u03BC\u03C0\u03BF\u03C1\u03B5\u03AF \u03BD\u03B1 \u03B8\u03C5\u03BC\u03AC\u03C4\u03B1\u03B9 \u03C4\u03B9\u03C2 \u03C1\u03C5\u03B8\u03BC\u03AF\u03C3\u03B5\u03B9\u03C2 \u03C3\u03B1\u03C2, \u03BD\u03B1 \u03BC\u03B5\u03C4\u03C1\u03AC \u03C4\u03B9\u03C2 \u03B5\u03C0\u03B9\u03C3\u03BA\u03AD\u03C8\u03B5\u03B9\u03C2 \u03BA\u03B1\u03B9 \u03C4\u03BF\u03BD \u03C7\u03C1\u03CC\u03BD\u03BF \u03C6\u03CC\u03C1\u03C4\u03C9\u03C3\u03B7\u03C2 \u03AE \u03BD\u03B1 \u03B5\u03BC\u03C6\u03B1\u03BD\u03AF\u03B6\u03B5\u03B9 \u03B4\u03B9\u03B1\u03C6\u03B7\u03BC\u03AF\u03C3\u03B5\u03B9\u03C2 \u03BC\u03B5 \u03B2\u03AC\u03C3\u03B7 \u03C4\u03B1 \u03B5\u03BD\u03B4\u03B9\u03B1\u03C6\u03AD\u03C1\u03BF\u03BD\u03C4\u03AC \u03C3\u03B1\u03C2. \u0395\u03C0\u03B9\u03BB\u03AD\u03B3\u03B5\u03C4\u03B5 \u03BE\u03B5\u03C7\u03C9\u03C1\u03B9\u03C3\u03C4\u03AC \u03BA\u03AC\u03B8\u03B5 \u03C7\u03C1\u03AE\u03C3\u03B7 \u03BA\u03B1\u03B9 \u03BC\u03C0\u03BF\u03C1\u03B5\u03AF\u03C4\u03B5 \u03BD\u03B1 \u03B1\u03BB\u03BB\u03AC\u03BE\u03B5\u03C4\u03B5 \u03B3\u03BD\u03CE\u03BC\u03B7 \u03BF\u03C0\u03BF\u03B9\u03B1\u03B4\u03AE\u03C0\u03BF\u03C4\u03B5 \u03C3\u03C4\u03B9\u03B3\u03BC\u03AE.",
      memberDisclosure: "\u0391\u03BD \u03AD\u03C7\u03B5\u03C4\u03B5 \u03C3\u03C5\u03BD\u03B4\u03B5\u03B8\u03B5\u03AF \u03C3\u03C4\u03BF\u03BD \u03BB\u03BF\u03B3\u03B1\u03C1\u03B9\u03B1\u03C3\u03BC\u03CC \u03C3\u03B1\u03C2, \u03BF \u03B9\u03B4\u03B9\u03BF\u03BA\u03C4\u03AE\u03C4\u03B7\u03C2 \u03C4\u03BF\u03C5 \u03B9\u03C3\u03C4\u03BF\u03C4\u03CC\u03C0\u03BF\u03C5 \u03BC\u03C0\u03BF\u03C1\u03B5\u03AF \u03BD\u03B1 \u03B4\u03B5\u03B9 \u03C4\u03B7\u03BD \u03B5\u03C0\u03B9\u03BB\u03BF\u03B3\u03AE \u03C3\u03B1\u03C2 \u03BC\u03B1\u03B6\u03AF \u03BC\u03B5 \u03C4\u03BF \u03CC\u03BD\u03BF\u03BC\u03B1 \u03C7\u03C1\u03AE\u03C3\u03C4\u03B7 \u03C3\u03B1\u03C2.",
      accept: "\u039D\u03B1 \u03B5\u03C0\u03B9\u03C4\u03C1\u03AD\u03C0\u03BF\u03BD\u03C4\u03B1\u03B9 \u03CC\u03BB\u03B1",
      reject: "\u0391\u03C0\u03CC\u03C1\u03C1\u03B9\u03C8\u03B7 \u03C0\u03C1\u03BF\u03B1\u03B9\u03C1\u03B5\u03C4\u03B9\u03BA\u03CE\u03BD cookie",
      choose: "\u0395\u03C0\u03B9\u03BB\u03BF\u03B3\u03AE \u03B1\u03BD\u03AC \u03BA\u03B1\u03C4\u03B7\u03B3\u03BF\u03C1\u03AF\u03B1",
      necessary: "\u03A4\u03B1 \u03B1\u03C0\u03B1\u03C1\u03B1\u03AF\u03C4\u03B7\u03C4\u03B1 cookie \u03B5\u03AF\u03BD\u03B1\u03B9 \u03C0\u03AC\u03BD\u03C4\u03B1 \u03B5\u03BD\u03B5\u03C1\u03B3\u03AC. \u039A\u03B1\u03C4\u03AC \u03C4\u03B7\u03BD \u03C0\u03C1\u03CE\u03C4\u03B7 \u03B5\u03C0\u03AF\u03C3\u03BA\u03B5\u03C8\u03B7, \u03BF\u03B9 \u03C0\u03C1\u03BF\u03B1\u03B9\u03C1\u03B5\u03C4\u03B9\u03BA\u03AD\u03C2 \u03BA\u03B1\u03C4\u03B7\u03B3\u03BF\u03C1\u03AF\u03B5\u03C2 \u03B5\u03AF\u03BD\u03B1\u03B9 \u03B1\u03BD\u03B5\u03BD\u03B5\u03C1\u03B3\u03AD\u03C2. \u0395\u03BD\u03B5\u03C1\u03B3\u03BF\u03C0\u03BF\u03B9\u03AE\u03C3\u03C4\u03B5 \u03CC\u03C3\u03B5\u03C2 \u03B8\u03AD\u03BB\u03B5\u03C4\u03B5 \u03BA\u03B1\u03B9 \u03C0\u03B1\u03C4\u03AE\u03C3\u03C4\u03B5 \xAB\u0391\u03C0\u03BF\u03B8\u03AE\u03BA\u03B5\u03C5\u03C3\u03B7 \u03B5\u03C0\u03B9\u03BB\u03BF\u03B3\u03CE\u03BD\xBB.",
      on: "\u0395\u03BD\u03B5\u03C1\u03B3\u03CC",
      off: "\u0391\u03BD\u03B5\u03BD\u03B5\u03C1\u03B3\u03CC",
      example: "\u03A0\u03B1\u03C1\u03AC\u03B4\u03B5\u03B9\u03B3\u03BC\u03B1",
      alwaysActive: "\u03A0\u03AC\u03BD\u03C4\u03B1 \u03B5\u03BD\u03B5\u03C1\u03B3\u03AC",
      essential: "\u0391\u03C0\u03B1\u03C1\u03B1\u03AF\u03C4\u03B7\u03C4\u03B1 cookie",
      essentialHelp: "\u0395\u03BE\u03C5\u03C0\u03B7\u03C1\u03B5\u03C4\u03BF\u03CD\u03BD \u03B2\u03B1\u03C3\u03B9\u03BA\u03AD\u03C2 \u03BB\u03B5\u03B9\u03C4\u03BF\u03C5\u03C1\u03B3\u03AF\u03B5\u03C2, \u03CC\u03C0\u03C9\u03C2 \u03B7 \u03C3\u03CD\u03BD\u03B4\u03B5\u03C3\u03B7 \u03C3\u03C4\u03BF\u03BD \u03BB\u03BF\u03B3\u03B1\u03C1\u03B9\u03B1\u03C3\u03BC\u03CC \u03C3\u03B1\u03C2.",
      essentialDetail: "\u0393\u03B9\u03B1 \u03C0\u03B1\u03C1\u03AC\u03B4\u03B5\u03B9\u03B3\u03BC\u03B1, \u03B4\u03B9\u03B1\u03C4\u03B7\u03C1\u03BF\u03CD\u03BD \u03C4\u03B7 \u03C3\u03CD\u03BD\u03B4\u03B5\u03C3\u03AE \u03C3\u03B1\u03C2 \u03C3\u03C4\u03BF\u03BD \u03BB\u03BF\u03B3\u03B1\u03C1\u03B9\u03B1\u03C3\u03BC\u03CC \u03C3\u03B1\u03C2 \u03BA\u03B1\u03B8\u03CE\u03C2 \u03BC\u03B5\u03C4\u03B1\u03BA\u03B9\u03BD\u03B5\u03AF\u03C3\u03C4\u03B5 \u03B1\u03C0\u03CC \u03C3\u03B5\u03BB\u03AF\u03B4\u03B1 \u03C3\u03B5 \u03C3\u03B5\u03BB\u03AF\u03B4\u03B1.",
      functional: "\u03A0\u03C1\u03BF\u03C4\u03B9\u03BC\u03AE\u03C3\u03B5\u03B9\u03C2 \u03B9\u03C3\u03C4\u03BF\u03C4\u03CC\u03C0\u03BF\u03C5",
      functionalHelp: "\u0394\u03B9\u03B1\u03C4\u03B7\u03C1\u03BF\u03CD\u03BD \u03C4\u03B9\u03C2 \u03C1\u03C5\u03B8\u03BC\u03AF\u03C3\u03B5\u03B9\u03C2 \u03C3\u03B1\u03C2 \u03B3\u03B9\u03B1 \u03C4\u03B7\u03BD \u03B5\u03C0\u03CC\u03BC\u03B5\u03BD\u03B7 \u03B5\u03C0\u03AF\u03C3\u03BA\u03B5\u03C8\u03B7.",
      functionalDetail: "\u0393\u03B9\u03B1 \u03C0\u03B1\u03C1\u03AC\u03B4\u03B5\u03B9\u03B3\u03BC\u03B1, \u03C3\u03C4\u03B7\u03BD \u03B5\u03C0\u03CC\u03BC\u03B5\u03BD\u03B7 \u03B5\u03C0\u03AF\u03C3\u03BA\u03B5\u03C8\u03AE \u03C3\u03B1\u03C2 \u03BF \u03B9\u03C3\u03C4\u03CC\u03C4\u03BF\u03C0\u03BF\u03C2 \u03BC\u03C0\u03BF\u03C1\u03B5\u03AF \u03BD\u03B1 \u03B1\u03BD\u03BF\u03AF\u03BE\u03B5\u03B9 \u03C3\u03C4\u03B7 \u03B3\u03BB\u03CE\u03C3\u03C3\u03B1 \u03C0\u03BF\u03C5 \u03B5\u03C0\u03B9\u03BB\u03AD\u03BE\u03B1\u03C4\u03B5.",
      analytics: "\u03A3\u03C4\u03B1\u03C4\u03B9\u03C3\u03C4\u03B9\u03BA\u03AC \u03B5\u03C0\u03B9\u03C3\u03BA\u03AD\u03C8\u03B5\u03C9\u03BD",
      analyticsHelp: "\u0394\u03B5\u03AF\u03C7\u03BD\u03BF\u03C5\u03BD \u03C0\u03CC\u03C3\u03B5\u03C2 \u03C6\u03BF\u03C1\u03AD\u03C2 \u03B1\u03BD\u03BF\u03AF\u03B3\u03B5\u03B9 \u03BA\u03AC\u03B8\u03B5 \u03C3\u03B5\u03BB\u03AF\u03B4\u03B1.",
      analyticsDetail: "\u0393\u03B9\u03B1 \u03C0\u03B1\u03C1\u03AC\u03B4\u03B5\u03B9\u03B3\u03BC\u03B1, \u03BF \u03B9\u03B4\u03B9\u03BF\u03BA\u03C4\u03AE\u03C4\u03B7\u03C2 \u03C4\u03BF\u03C5 \u03B9\u03C3\u03C4\u03BF\u03C4\u03CC\u03C0\u03BF\u03C5 \u03BC\u03C0\u03BF\u03C1\u03B5\u03AF \u03BD\u03B1 \u03B4\u03B5\u03B9 \u03C0\u03BF\u03B9\u03B1 \u03AC\u03C1\u03B8\u03C1\u03B1 \u03B4\u03B9\u03B1\u03B2\u03AC\u03B6\u03BF\u03BD\u03C4\u03B1\u03B9 \u03C0\u03B5\u03C1\u03B9\u03C3\u03C3\u03CC\u03C4\u03B5\u03C1\u03BF.",
      performance: "\u03A4\u03B1\u03C7\u03CD\u03C4\u03B7\u03C4\u03B1 \u03C6\u03CC\u03C1\u03C4\u03C9\u03C3\u03B7\u03C2",
      performanceHelp: "\u039C\u03B5\u03C4\u03C1\u03AC \u03C0\u03CC\u03C3\u03BF \u03C7\u03C1\u03CC\u03BD\u03BF \u03C7\u03C1\u03B5\u03B9\u03AC\u03B6\u03BF\u03BD\u03C4\u03B1\u03B9 \u03BF\u03B9 \u03C3\u03B5\u03BB\u03AF\u03B4\u03B5\u03C2 \u03B3\u03B9\u03B1 \u03BD\u03B1 \u03C6\u03BF\u03C1\u03C4\u03CE\u03C3\u03BF\u03C5\u03BD.",
      performanceDetail: "\u039F\u03B9 \u03BC\u03B5\u03C4\u03C1\u03AE\u03C3\u03B5\u03B9\u03C2 \u03B2\u03BF\u03B7\u03B8\u03BF\u03CD\u03BD \u03C3\u03C4\u03BF\u03BD \u03B5\u03BD\u03C4\u03BF\u03C0\u03B9\u03C3\u03BC\u03CC \u03C4\u03C9\u03BD \u03C3\u03B5\u03BB\u03AF\u03B4\u03C9\u03BD \u03C0\u03BF\u03C5 \u03B1\u03C1\u03B3\u03BF\u03CD\u03BD \u03BD\u03B1 \u03C6\u03BF\u03C1\u03C4\u03CE\u03C3\u03BF\u03C5\u03BD.",
      marketing: "\u0394\u03B9\u03B1\u03C6\u03B7\u03BC\u03AF\u03C3\u03B5\u03B9\u03C2 \u03B2\u03AC\u03C3\u03B5\u03B9 \u03B5\u03BD\u03B4\u03B9\u03B1\u03C6\u03B5\u03C1\u03CC\u03BD\u03C4\u03C9\u03BD",
      marketingHelp: "\u0395\u03C0\u03B9\u03C4\u03C1\u03AD\u03C0\u03BF\u03C5\u03BD \u03C4\u03B7\u03BD \u03B5\u03C0\u03B9\u03BB\u03BF\u03B3\u03AE \u03B4\u03B9\u03B1\u03C6\u03B7\u03BC\u03AF\u03C3\u03B5\u03C9\u03BD \u03BC\u03B5 \u03B2\u03AC\u03C3\u03B7 \u03C4\u03B1 \u03B5\u03BD\u03B4\u03B9\u03B1\u03C6\u03AD\u03C1\u03BF\u03BD\u03C4\u03AC \u03C3\u03B1\u03C2.",
      marketingDetail: "\u0393\u03B9\u03B1 \u03C0\u03B1\u03C1\u03AC\u03B4\u03B5\u03B9\u03B3\u03BC\u03B1, \u03BC\u03C0\u03BF\u03C1\u03B5\u03AF \u03BD\u03B1 \u03B4\u03B5\u03AF\u03C4\u03B5 \u03B4\u03B9\u03B1\u03C6\u03B7\u03BC\u03AF\u03C3\u03B5\u03B9\u03C2 \u03B3\u03B9\u03B1 \u03C0\u03C1\u03BF\u03CA\u03CC\u03BD\u03C4\u03B1 \u03C0\u03B1\u03C1\u03CC\u03BC\u03BF\u03B9\u03B1 \u03BC\u03B5 \u03CC\u03C3\u03B1 \u03AD\u03C7\u03B5\u03C4\u03B5 \u03AE\u03B4\u03B7 \u03B4\u03B5\u03B9.",
      poweredBy: "\u03A0\u03B1\u03C1\u03AD\u03C7\u03B5\u03C4\u03B1\u03B9 \u03B1\u03C0\u03CC \u03C4\u03BF {brand}",
      save: "\u0391\u03C0\u03BF\u03B8\u03AE\u03BA\u03B5\u03C5\u03C3\u03B7 \u03B5\u03C0\u03B9\u03BB\u03BF\u03B3\u03CE\u03BD",
      close: "\u039A\u03BB\u03B5\u03AF\u03C3\u03B9\u03BC\u03BF",
      privacy: "\u03A0\u03BF\u03BB\u03B9\u03C4\u03B9\u03BA\u03AE \u03B3\u03B9\u03B1 \u03C4\u03B1 cookie",
      language: "\u0393\u03BB\u03CE\u03C3\u03C3\u03B1",
      auto: "\u0393\u03BB\u03CE\u03C3\u03C3\u03B1 \u03C3\u03C5\u03C3\u03BA\u03B5\u03C5\u03AE\u03C2 (\u03B1\u03C5\u03C4\u03CC\u03BC\u03B1\u03C4\u03B1)",
      saved: "\u039F\u03B9 \u03B5\u03C0\u03B9\u03BB\u03BF\u03B3\u03AD\u03C2 \u03C3\u03B1\u03C2 \u03B1\u03C0\u03BF\u03B8\u03B7\u03BA\u03B5\u03CD\u03C4\u03B7\u03BA\u03B1\u03BD.",
      pending: "\u039F\u03B9 \u03B5\u03C0\u03B9\u03BB\u03BF\u03B3\u03AD\u03C2 \u03C3\u03B1\u03C2 \u03B9\u03C3\u03C7\u03CD\u03BF\u03C5\u03BD \u03C3\u03B5 \u03B1\u03C5\u03C4\u03AE \u03C4\u03B7 \u03C3\u03C5\u03C3\u03BA\u03B5\u03C5\u03AE. \u0397 \u03B1\u03C0\u03BF\u03C3\u03C4\u03BF\u03BB\u03AE \u03C4\u03BF\u03C5\u03C2 \u03C3\u03C4\u03BF\u03BD \u03B4\u03B9\u03B1\u03BA\u03BF\u03BC\u03B9\u03C3\u03C4\u03AE \u03B5\u03BA\u03BA\u03C1\u03B5\u03BC\u03B5\u03AF.",
      retry: "\u039D\u03AD\u03B1 \u03C0\u03C1\u03BF\u03C3\u03C0\u03AC\u03B8\u03B5\u03B9\u03B1",
      failed: "\u039F\u03B9 \u03B5\u03C0\u03B9\u03BB\u03BF\u03B3\u03AD\u03C2 \u03C3\u03B1\u03C2 \u03B9\u03C3\u03C7\u03CD\u03BF\u03C5\u03BD \u03C3\u03B5 \u03B1\u03C5\u03C4\u03CC \u03C4\u03BF \u03C0\u03C1\u03CC\u03B3\u03C1\u03B1\u03BC\u03BC\u03B1 \u03C0\u03B5\u03C1\u03B9\u03AE\u03B3\u03B7\u03C3\u03B7\u03C2. \u0394\u03B5\u03BD \u03AE\u03C4\u03B1\u03BD \u03B4\u03C5\u03BD\u03B1\u03C4\u03AE \u03B7 \u03B1\u03C0\u03BF\u03B8\u03AE\u03BA\u03B5\u03C5\u03C3\u03AE \u03C4\u03BF\u03C5\u03C2 \u03C3\u03C4\u03BF\u03BD \u03B4\u03B9\u03B1\u03BA\u03BF\u03BC\u03B9\u03C3\u03C4\u03AE."
    },
    az: {
      title: "Kuki se\xE7iml\u0259rim",
      bannerTitle: "Bu saytda kukil\u0259r nec\u0259 istifad\u0259 olunur?",
      preferenceTitle: "Kuki se\xE7iml\u0259rim",
      intro: "\u0130caz\u0259nizl\u0259 sayt t\u0259nziml\u0259m\u0259l\u0259rinizi yadda saxlaya, ziyar\u0259tl\u0259ri saya, s\u0259hif\u0259l\u0259rin a\xE7\u0131lma vaxt\u0131n\u0131 \xF6l\xE7\u0259 v\u0259 ya maraqlar\u0131n\u0131za uy\u011Fun reklam g\xF6st\u0259r\u0259 bil\u0259r. H\u0259r m\u0259qs\u0259d \xFC\xE7\xFCn ayr\u0131ca q\u0259rar ver\u0259 v\u0259 se\xE7iminizi ist\u0259nil\u0259n vaxt d\u0259yi\u015F\u0259 bil\u0259rsiniz.",
      memberDisclosure: "Hesab\u0131n\u0131za daxil olmusunuzsa, sayt sahibi bu se\xE7imi istifad\u0259\xE7i ad\u0131n\u0131zla birlikd\u0259 g\xF6r\u0259 bil\u0259r.",
      accept: "Ham\u0131s\u0131na icaz\u0259 ver",
      reject: "\u0130st\u0259y\u0259 ba\u011Fl\u0131 kukil\u0259ri r\u0259dd et",
      choose: "Kukil\u0259ri \xF6z\xFCm se\xE7im",
      necessary: "Z\u0259ruri kukil\u0259r h\u0259mi\u015F\u0259 aktivdir. \u0130lk ziyar\u0259td\u0259 ist\u0259y\u0259 ba\u011Fl\u0131 kateqoriyalar s\xF6n\xFCl\xFC olur. \u0130st\u0259dikl\u0259rinizi aktiv edib \u201CSe\xE7iml\u0259rimi yadda saxla\u201D d\xFCym\u0259sin\u0259 bas\u0131n.",
      on: "A\xE7\u0131q",
      off: "Ba\u011Fl\u0131",
      example: "N\xFCmun\u0259",
      alwaysActive: "H\u0259mi\u015F\u0259 aktivdir",
      essential: "Z\u0259ruri kukil\u0259r",
      essentialHelp: "Hesaba giri\u015F kimi \u0259sas funksiyalar\u0131n i\u015Fl\u0259m\u0259sin\u0259 k\xF6m\u0259k edir.",
      essentialDetail: "M\u0259s\u0259l\u0259n, s\u0259hif\u0259l\u0259r aras\u0131nda ke\xE7id ed\u0259nd\u0259 hesab\u0131n\u0131zdan \xE7\u0131xmama\u011F\u0131n\u0131za k\xF6m\u0259k ed\u0259 bil\u0259r.",
      functional: "Sayt se\xE7iml\u0259rim",
      functionalHelp: "T\u0259nziml\u0259m\u0259l\u0259rinizi n\xF6vb\u0259ti ziyar\u0259tiniz \xFC\xE7\xFCn yadda saxlay\u0131r.",
      functionalDetail: "M\u0259s\u0259l\u0259n, n\xF6vb\u0259ti ziyar\u0259tinizd\u0259 sayt se\xE7diyiniz dild\u0259 a\xE7\u0131la bil\u0259r.",
      analytics: "Ziyar\u0259t statistikas\u0131",
      analyticsHelp: "H\u0259r s\u0259hif\u0259nin ne\xE7\u0259 d\u0259f\u0259 a\xE7\u0131ld\u0131\u011F\u0131n\u0131 g\xF6st\u0259rir.",
      analyticsDetail: "M\u0259s\u0259l\u0259n, sayt sahibi hans\u0131 yaz\u0131lar\u0131n daha \xE7ox oxundu\u011Funu g\xF6r\u0259 bil\u0259r.",
      performance: "S\u0259hif\u0259l\u0259rin a\xE7\u0131lma s\xFCr\u0259ti",
      performanceHelp: "S\u0259hif\u0259l\u0259rin n\u0259 q\u0259d\u0259r vaxta a\xE7\u0131ld\u0131\u011F\u0131n\u0131 \xF6l\xE7\xFCr.",
      performanceDetail: "Bu \xF6l\xE7m\u0259l\u0259r gec a\xE7\u0131lan s\u0259hif\u0259l\u0259ri m\xFC\u0259yy\u0259n etm\u0259y\u0259 k\xF6m\u0259k ed\u0259 bil\u0259r.",
      marketing: "Maraqlar\u0131ma uy\u011Fun reklamlar",
      marketingHelp: "G\xF6r\u0259c\u0259yiniz reklamlar\u0131 maraqlar\u0131n\u0131za uy\u011Fun se\xE7m\u0259y\u0259 imkan verir.",
      marketingDetail: "M\u0259s\u0259l\u0259n, baxd\u0131\u011F\u0131n\u0131z m\u0259hsullara b\u0259nz\u0259r m\u0259hsullar\u0131n reklamlar\u0131n\u0131 g\xF6r\u0259 bil\u0259rsiniz.",
      poweredBy: "{brand} t\u0259r\u0259find\u0259n t\u0259qdim olunur",
      save: "Se\xE7iml\u0259rimi yadda saxla",
      close: "Ba\u011Fla",
      privacy: "Kukil\u0259r haqq\u0131nda m\u0259lumat",
      language: "Dil",
      auto: "Cihaz\u0131n dili (avtomatik)",
      saved: "Se\xE7iml\u0259riniz yadda saxlan\u0131ld\u0131.",
      pending: "Se\xE7iml\u0259riniz bu cihazda t\u0259tbiq edilir. Qeyd g\xF6nd\u0259rilm\u0259yi g\xF6zl\u0259yir.",
      retry: "Yenid\u0259n c\u0259hd et",
      failed: "Se\xE7iml\u0259riniz bu brauzerd\u0259 t\u0259tbiq edilir. Server qeydi saxlaya bilm\u0259di."
    },
    tk: {
      title: "Kuki sa\xFDlawlarym",
      bannerTitle: "Bu sa\xFDt kukileri n\xE4hili ulan\xFDar?",
      preferenceTitle: "Kuki sa\xFDlawlarym",
      intro: "Rugsat berse\u0148iz, sa\xFDt sazlamalary\u0148yzy \xFDatda saklap, sahypalara n\xE4\xE7e gezek giril\xFD\xE4ndigini sanap, a\xE7yly\u015F wagtyny \xF6l\xE7\xE4p \xFDa-da gyzyklanmalary\u0148yza g\xF6r\xE4 mahabat g\xF6rkezip biler. Her maksat \xFC\xE7in a\xFDratyn rugsat berip, sa\xFDlawy\u0148yzy isl\xE4n wagty\u0148yz \xFC\xFDtgedip bilersi\u0148iz.",
      memberDisclosure: "Hasaby\u0148yza giren bolsa\u0148yz, sa\xFDty\u0148 e\xFDesi bu sa\xFDlawy ulanyjy ady\u0148yz bilen bilelikde g\xF6r\xFCp biler.",
      accept: "\xC4hlisine rugsat ber",
      reject: "H\xF6kmany d\xE4l kukileri ret et",
      choose: "Kukileri \xF6z\xFCm sa\xFDla\xFDyn",
      necessary: "Zerur kukiler hemi\u015Fe a\xE7yk. Ilkinji gezek gireni\u0148izde h\xF6kmany d\xE4l toparlar \xF6\xE7\xFCrilen. Isle\xFD\xE4nleri\u0148izi a\xE7y\u0148 we \u201CSa\xFDlawlarymy \xFDatda sakla\u201D d\xFCwmesine basy\u0148.",
      on: "A\xE7yk",
      off: "\xD6\xE7\xFCk",
      example: "Mysal",
      alwaysActive: "Elmydama i\u015Fje\u0148",
      essential: "Zerur kukiler",
      essentialHelp: "Hasaby\u0148yza girmek \xFDaly esasy i\u015Fleri \xFDerine \xFDetirm\xE4ge k\xF6mek ed\xFD\xE4r.",
      essentialDetail: "Mysal \xFC\xE7in, bir sahypadan be\xFDlekisine ge\xE7eni\u0148izde hasaby\u0148yzdan \xE7ykmazlyga k\xF6mek edip biler.",
      functional: "Sa\xFDt sazlamalary",
      functionalHelp: "Sa\xFDty\u0148 sazlamalary\u0148yzy indiki gezek \xFC\xE7in \xFDatda saklamagyna m\xFCmkin\xE7ilik ber\xFD\xE4r.",
      functionalDetail: "Mysal \xFC\xE7in, indiki gezek sa\xFDt sa\xFDlan dili\u0148izde a\xE7ylyp biler.",
      analytics: "Saparlary\u0148 sany",
      analyticsHelp: "Her sahypany\u0148 n\xE4\xE7e gezek a\xE7ylandygyny g\xF6rkez\xFD\xE4r.",
      analyticsDetail: "Mysal \xFC\xE7in, sa\xFDty\u0148 e\xFDesi ha\xFDsy makalalary\u0148 k\xF6p okal\xFDandygyny g\xF6r\xFCp biler.",
      performance: "Sahypalary\u0148 a\xE7yly\u015F tizligi",
      performanceHelp: "Sahypalary\u0148 n\xE4\xE7e wagtda a\xE7yl\xFDandygyny \xF6l\xE7e\xFD\xE4r.",
      performanceDetail: "Bu \xF6l\xE7egler ha\xFDal a\xE7yl\xFDan sahypalary tapmaga k\xF6mek edip biler.",
      marketing: "Gyzyklanmalaryma g\xF6r\xE4 mahabat",
      marketingHelp: "G\xF6rkezil\xFD\xE4n mahabaty gyzyklanmalary\u0148yza g\xF6r\xE4 sa\xFDlamaga m\xFCmkin\xE7ilik ber\xFD\xE4r.",
      marketingDetail: "Mysal \xFC\xE7in, g\xF6ren harytlary\u0148yza me\u0148ze\u015F harytlary\u0148 mahabatlaryny g\xF6r\xFCp bilersi\u0148iz.",
      poweredBy: "{brand} tarapyndan h\xF6d\xFCrlen\xFD\xE4r",
      save: "Sa\xFDlawlarymy \xFDatda sakla",
      close: "\xDDap",
      privacy: "Kukiler barada maglumat",
      language: "Dil",
      auto: "Enjamy\u0148 dili (awtomatik)",
      saved: "Sa\xFDlawlary\u0148yz \xFDatda saklandy.",
      pending: "Sa\xFDlawlary\u0148yz \u015Fu enjamda g\xFC\xFDje gir\xFD\xE4r. \xDDazgy iberilmegine gara\u015F\xFDar.",
      retry: "Ga\xFDtadan synany\u015F",
      failed: "Sa\xFDlawlary\u0148yz \u015Fu brauzerde g\xFC\xFDje gir\xFD\xE4r. Serwer \xFDazgyny \xFDatda saklap bilmedi."
    },
    ar: {
      title: "\u062A\u0641\u0636\u064A\u0644\u0627\u062A\u064A \u0644\u0645\u0644\u0641\u0627\u062A \u062A\u0639\u0631\u064A\u0641 \u0627\u0644\u0627\u0631\u062A\u0628\u0627\u0637",
      bannerTitle: "\u0643\u064A\u0641 \u064A\u0633\u062A\u062E\u062F\u0645 \u0647\u0630\u0627 \u0627\u0644\u0645\u0648\u0642\u0639 \u0645\u0644\u0641\u0627\u062A \u0627\u0644\u0627\u0631\u062A\u0628\u0627\u0637\u061F",
      preferenceTitle: "\u062A\u0641\u0636\u064A\u0644\u0627\u062A\u064A \u0644\u0645\u0644\u0641\u0627\u062A \u062A\u0639\u0631\u064A\u0641 \u0627\u0644\u0627\u0631\u062A\u0628\u0627\u0637",
      intro: "\u0628\u0625\u0630\u0646\u0643\u060C \u064A\u0645\u0643\u0646 \u0644\u0644\u0645\u0648\u0642\u0639 \u062A\u0630\u0643\u0651\u0631 \u0625\u0639\u062F\u0627\u062F\u0627\u062A\u0643\u060C \u0623\u0648 \u0639\u062F\u0651 \u0627\u0644\u0632\u064A\u0627\u0631\u0627\u062A\u060C \u0623\u0648 \u0642\u064A\u0627\u0633 \u0648\u0642\u062A \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0635\u0641\u062D\u0627\u062A\u060C \u0623\u0648 \u0639\u0631\u0636 \u0625\u0639\u0644\u0627\u0646\u0627\u062A \u062A\u0646\u0627\u0633\u0628 \u0627\u0647\u062A\u0645\u0627\u0645\u0627\u062A\u0643. \u064A\u0645\u0643\u0646\u0643 \u0627\u062E\u062A\u064A\u0627\u0631 \u0643\u0644 \u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0639\u0644\u0649 \u062D\u062F\u0629 \u0648\u062A\u063A\u064A\u064A\u0631 \u0631\u0623\u064A\u0643 \u0645\u062A\u0649 \u0634\u0626\u062A.",
      memberDisclosure: "\u0625\u0630\u0627 \u0633\u062C\u0651\u0644\u062A \u0627\u0644\u062F\u062E\u0648\u0644 \u0625\u0644\u0649 \u062D\u0633\u0627\u0628\u0643\u060C \u064A\u0645\u0643\u0646 \u0644\u0645\u0627\u0644\u0643 \u0627\u0644\u0645\u0648\u0642\u0639 \u0631\u0624\u064A\u0629 \u0647\u0630\u0627 \u0627\u0644\u0627\u062E\u062A\u064A\u0627\u0631 \u0645\u0639 \u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u062E\u0627\u0635 \u0628\u0643.",
      accept: "\u0627\u0644\u0633\u0645\u0627\u062D \u0628\u0627\u0644\u0643\u0644",
      reject: "\u0631\u0641\u0636 \u0645\u0644\u0641\u0627\u062A \u062A\u0639\u0631\u064A\u0641 \u0627\u0644\u0627\u0631\u062A\u0628\u0627\u0637 \u0627\u0644\u0627\u062E\u062A\u064A\u0627\u0631\u064A\u0629",
      choose: "\u0627\u062E\u062A\u064A\u0627\u0631 \u0645\u0627 \u0623\u0633\u0645\u062D \u0628\u0647",
      necessary: "\u0645\u0644\u0641\u0627\u062A \u062A\u0639\u0631\u064A\u0641 \u0627\u0644\u0627\u0631\u062A\u0628\u0627\u0637 \u0627\u0644\u0636\u0631\u0648\u0631\u064A\u0629 \u0645\u0641\u0639\u0651\u0644\u0629 \u062F\u0627\u0626\u0645\u064B\u0627. \u0639\u0646\u062F \u0632\u064A\u0627\u0631\u062A\u0643 \u0627\u0644\u0623\u0648\u0644\u0649 \u062A\u0643\u0648\u0646 \u0627\u0644\u0641\u0626\u0627\u062A \u0627\u0644\u0627\u062E\u062A\u064A\u0627\u0631\u064A\u0629 \u0645\u0639\u0637\u0651\u0644\u0629. \u0641\u0639\u0651\u0644 \u0627\u0644\u0641\u0626\u0627\u062A \u0627\u0644\u062A\u064A \u062A\u0631\u064A\u062F\u0647\u0627 \u062B\u0645 \u0627\u062E\u062A\u0631 \xAB\u062D\u0641\u0638 \u0627\u062E\u062A\u064A\u0627\u0631\u0627\u062A\u064A\xBB.",
      on: "\u0645\u0641\u0639\u0651\u0644",
      off: "\u0645\u0639\u0637\u0651\u0644",
      example: "\u0645\u062B\u0627\u0644",
      alwaysActive: "\u0645\u0641\u0639\u0651\u0644\u0629 \u062F\u0627\u0626\u0645\u064B\u0627",
      essential: "\u0645\u0644\u0641\u0627\u062A \u0627\u0644\u0627\u0631\u062A\u0628\u0627\u0637 \u0627\u0644\u0636\u0631\u0648\u0631\u064A\u0629",
      essentialHelp: "\u062A\u0633\u0627\u0639\u062F \u0641\u064A \u062A\u0634\u063A\u064A\u0644 \u0648\u0638\u0627\u0626\u0641 \u0623\u0633\u0627\u0633\u064A\u0629 \u0645\u062B\u0644 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0625\u0644\u0649 \u062D\u0633\u0627\u0628\u0643.",
      essentialDetail: "\u0642\u062F \u062A\u0633\u0627\u0639\u062F \u0645\u062B\u0644\u064B\u0627 \u0641\u064A \u0625\u0628\u0642\u0627\u0626\u0643 \u0645\u0633\u062C\u0651\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0623\u062B\u0646\u0627\u0621 \u0627\u0644\u062A\u0646\u0642\u0651\u0644 \u0628\u064A\u0646 \u0627\u0644\u0635\u0641\u062D\u0627\u062A.",
      functional: "\u062A\u0641\u0636\u064A\u0644\u0627\u062A \u0627\u0644\u0645\u0648\u0642\u0639",
      functionalHelp: "\u062A\u062D\u0641\u0638 \u0625\u0639\u062F\u0627\u062F\u0627\u062A\u0643 \u0644\u0644\u0632\u064A\u0627\u0631\u0629 \u0627\u0644\u0642\u0627\u062F\u0645\u0629.",
      functionalDetail: "\u0645\u062B\u0644\u064B\u0627\u060C \u0642\u062F \u064A\u0641\u062A\u062D \u0627\u0644\u0645\u0648\u0642\u0639 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u062A\u064A \u0627\u062E\u062A\u0631\u062A\u0647\u0627 \u0639\u0646\u062F \u0632\u064A\u0627\u0631\u062A\u0643 \u0627\u0644\u062A\u0627\u0644\u064A\u0629.",
      analytics: "\u0625\u062D\u0635\u0627\u0621\u0627\u062A \u0627\u0644\u0632\u064A\u0627\u0631\u0627\u062A",
      analyticsHelp: "\u062A\u0628\u064A\u0651\u0646 \u0639\u062F\u062F \u0645\u0631\u0627\u062A \u0641\u062A\u062D \u0643\u0644 \u0635\u0641\u062D\u0629.",
      analyticsDetail: "\u0645\u062B\u0644\u064B\u0627\u060C \u064A\u0645\u0643\u0646 \u0644\u0635\u0627\u062D\u0628 \u0627\u0644\u0645\u0648\u0642\u0639 \u0645\u0639\u0631\u0641\u0629 \u0627\u0644\u0645\u0642\u0627\u0644\u0627\u062A \u0627\u0644\u0623\u0643\u062B\u0631 \u0642\u0631\u0627\u0621\u0629.",
      performance: "\u0633\u0631\u0639\u0629 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0635\u0641\u062D\u0627\u062A",
      performanceHelp: "\u062A\u0642\u064A\u0633 \u0627\u0644\u0648\u0642\u062A \u0627\u0644\u0630\u064A \u062A\u0633\u062A\u063A\u0631\u0642\u0647 \u0627\u0644\u0635\u0641\u062D\u0627\u062A \u0641\u064A \u0627\u0644\u062A\u062D\u0645\u064A\u0644.",
      performanceDetail: "\u064A\u0645\u0643\u0646 \u0644\u0647\u0630\u0647 \u0627\u0644\u0642\u064A\u0627\u0633\u0627\u062A \u0623\u0646 \u062A\u0633\u0627\u0639\u062F \u0641\u064A \u062A\u062D\u062F\u064A\u062F \u0627\u0644\u0635\u0641\u062D\u0627\u062A \u0627\u0644\u0628\u0637\u064A\u0626\u0629.",
      marketing: "\u0625\u0639\u0644\u0627\u0646\u0627\u062A \u062D\u0633\u0628 \u0627\u0647\u062A\u0645\u0627\u0645\u0627\u062A\u064A",
      marketingHelp: "\u062A\u062A\u064A\u062D \u0627\u062E\u062A\u064A\u0627\u0631 \u0627\u0644\u0625\u0639\u0644\u0627\u0646\u0627\u062A \u0627\u0644\u062A\u064A \u062A\u0638\u0647\u0631 \u0644\u0643 \u0628\u0646\u0627\u0621\u064B \u0639\u0644\u0649 \u0627\u0647\u062A\u0645\u0627\u0645\u0627\u062A\u0643.",
      marketingDetail: "\u0645\u062B\u0644\u064B\u0627\u060C \u0642\u062F \u062A\u0638\u0647\u0631 \u0644\u0643 \u0625\u0639\u0644\u0627\u0646\u0627\u062A \u0644\u0645\u0646\u062A\u062C\u0627\u062A \u062A\u0634\u0628\u0647 \u0645\u0627 \u0633\u0628\u0642 \u0623\u0646 \u0627\u0637\u0651\u0644\u0639\u062A \u0639\u0644\u064A\u0647.",
      poweredBy: "\u0645\u0642\u062F\u0651\u0645 \u0645\u0646 {brand}",
      save: "\u062D\u0641\u0638 \u0627\u062E\u062A\u064A\u0627\u0631\u0627\u062A\u064A",
      close: "\u0625\u063A\u0644\u0627\u0642",
      privacy: "\u0625\u0634\u0639\u0627\u0631 \u0645\u0644\u0641\u0627\u062A \u0627\u0644\u0627\u0631\u062A\u0628\u0627\u0637",
      language: "\u0627\u0644\u0644\u063A\u0629",
      auto: "\u0644\u063A\u0629 \u0627\u0644\u062C\u0647\u0627\u0632 (\u062A\u0644\u0642\u0627\u0626\u064A\u064B\u0627)",
      saved: "\u062D\u064F\u0641\u0638\u062A \u0627\u062E\u062A\u064A\u0627\u0631\u0627\u062A\u0643.",
      pending: "\u062A\u0633\u0631\u064A \u0627\u062E\u062A\u064A\u0627\u0631\u0627\u062A\u0643 \u0639\u0644\u0649 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632. \u0627\u0644\u0633\u062C\u0644 \u0641\u064A \u0627\u0646\u062A\u0638\u0627\u0631 \u0627\u0644\u0625\u0631\u0633\u0627\u0644.",
      retry: "\u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629",
      failed: "\u062A\u0633\u0631\u064A \u0627\u062E\u062A\u064A\u0627\u0631\u0627\u062A\u0643 \u0641\u064A \u0647\u0630\u0627 \u0627\u0644\u0645\u062A\u0635\u0641\u062D. \u062A\u0639\u0630\u0651\u0631 \u0639\u0644\u0649 \u0627\u0644\u062E\u0627\u062F\u0645 \u062D\u0641\u0638 \u0627\u0644\u0633\u062C\u0644."
    },
    fa: {
      title: "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u06A9\u0648\u06A9\u06CC \u0645\u0646",
      bannerTitle: "\u0627\u06CC\u0646 \u0633\u0627\u06CC\u062A \u0686\u06AF\u0648\u0646\u0647 \u0627\u0632 \u06A9\u0648\u06A9\u06CC\u200C\u0647\u0627 \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0645\u06CC\u200C\u06A9\u0646\u062F\u061F",
      preferenceTitle: "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u06A9\u0648\u06A9\u06CC \u0645\u0646",
      intro: "\u0628\u0627 \u0627\u062C\u0627\u0632\u0647\u0654 \u0634\u0645\u0627\u060C \u0633\u0627\u06CC\u062A \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u062F \u062A\u0646\u0638\u06CC\u0645\u0627\u062A\u062A\u0627\u0646 \u0631\u0627 \u0628\u0647 \u062E\u0627\u0637\u0631 \u0628\u0633\u067E\u0627\u0631\u062F\u060C \u0628\u0627\u0632\u062F\u06CC\u062F\u0647\u0627 \u0631\u0627 \u0628\u0634\u0645\u0627\u0631\u062F\u060C \u0632\u0645\u0627\u0646 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u0635\u0641\u062D\u0647\u200C\u0647\u0627 \u0631\u0627 \u0628\u0633\u0646\u062C\u062F \u06CC\u0627 \u0628\u0631 \u0627\u0633\u0627\u0633 \u0639\u0644\u0627\u0642\u0647\u200C\u0647\u0627\u06CC\u062A\u0627\u0646 \u062A\u0628\u0644\u06CC\u063A \u0646\u0634\u0627\u0646 \u062F\u0647\u062F. \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u06CC\u062F \u062F\u0631\u0628\u0627\u0631\u0647\u0654 \u0647\u0631 \u06A9\u0627\u0631\u0628\u0631\u062F \u062C\u062F\u0627\u06AF\u0627\u0646\u0647 \u062A\u0635\u0645\u06CC\u0645 \u0628\u06AF\u06CC\u0631\u06CC\u062F \u0648 \u0647\u0631 \u0648\u0642\u062A \u062E\u0648\u0627\u0633\u062A\u06CC\u062F \u0646\u0638\u0631\u062A\u0627\u0646 \u0631\u0627 \u062A\u063A\u06CC\u06CC\u0631 \u062F\u0647\u06CC\u062F.",
      memberDisclosure: "\u0627\u06AF\u0631 \u0648\u0627\u0631\u062F \u062D\u0633\u0627\u0628 \u062E\u0648\u062F \u0634\u062F\u0647 \u0628\u0627\u0634\u06CC\u062F\u060C \u0645\u0627\u0644\u06A9 \u0633\u0627\u06CC\u062A \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u062F \u0627\u06CC\u0646 \u0627\u0646\u062A\u062E\u0627\u0628 \u0631\u0627 \u0647\u0645\u0631\u0627\u0647 \u0628\u0627 \u0646\u0627\u0645 \u06A9\u0627\u0631\u0628\u0631\u06CC \u0634\u0645\u0627 \u0628\u0628\u06CC\u0646\u062F.",
      accept: "\u0627\u062C\u0627\u0632\u0647 \u0628\u0647 \u0647\u0645\u0647",
      reject: "\u0631\u062F \u06A9\u0631\u062F\u0646 \u06A9\u0648\u06A9\u06CC\u200C\u0647\u0627\u06CC \u0627\u062E\u062A\u06CC\u0627\u0631\u06CC",
      choose: "\u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0648\u06A9\u06CC\u200C\u0647\u0627",
      necessary: "\u06A9\u0648\u06A9\u06CC\u200C\u0647\u0627\u06CC \u0636\u0631\u0648\u0631\u06CC \u0647\u0645\u06CC\u0634\u0647 \u0631\u0648\u0634\u0646 \u0647\u0633\u062A\u0646\u062F. \u062F\u0631 \u0646\u062E\u0633\u062A\u06CC\u0646 \u0628\u0627\u0632\u062F\u06CC\u062F\u060C \u062F\u0633\u062A\u0647\u200C\u0647\u0627\u06CC \u0627\u062E\u062A\u06CC\u0627\u0631\u06CC \u062E\u0627\u0645\u0648\u0634\u200C\u0627\u0646\u062F. \u062F\u0633\u062A\u0647\u200C\u0647\u0627\u06CC \u062F\u0644\u062E\u0648\u0627\u0647 \u0631\u0627 \u0631\u0648\u0634\u0646 \u06A9\u0646\u06CC\u062F \u0648 \xAB\u0630\u062E\u06CC\u0631\u0647\u0654 \u0627\u0646\u062A\u062E\u0627\u0628\u200C\u0647\u0627\u06CC\u0645\xBB \u0631\u0627 \u0628\u0632\u0646\u06CC\u062F.",
      on: "\u0631\u0648\u0634\u0646",
      off: "\u062E\u0627\u0645\u0648\u0634",
      example: "\u0646\u0645\u0648\u0646\u0647",
      alwaysActive: "\u0647\u0645\u06CC\u0634\u0647 \u0641\u0639\u0627\u0644",
      essential: "\u06A9\u0648\u06A9\u06CC\u200C\u0647\u0627\u06CC \u0636\u0631\u0648\u0631\u06CC",
      essentialHelp: "\u0628\u0647 \u06A9\u0627\u0631\u06A9\u0631\u062F \u0628\u062E\u0634\u200C\u0647\u0627\u06CC \u0627\u0635\u0644\u06CC \u0633\u0627\u06CC\u062A\u060C \u0627\u0632 \u062C\u0645\u0644\u0647 \u0648\u0631\u0648\u062F \u0628\u0647 \u062D\u0633\u0627\u0628\u060C \u06A9\u0645\u06A9 \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F.",
      essentialDetail: "\u0628\u0631\u0627\u06CC \u0646\u0645\u0648\u0646\u0647\u060C \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u0646\u062F \u0647\u0646\u06AF\u0627\u0645 \u0631\u0641\u062A\u0646 \u0627\u0632 \u06CC\u06A9 \u0635\u0641\u062D\u0647 \u0628\u0647 \u0635\u0641\u062D\u0647\u0654 \u062F\u06CC\u06AF\u0631 \u0634\u0645\u0627 \u0631\u0627 \u062F\u0631 \u062D\u0633\u0627\u0628\u062A\u0627\u0646 \u0646\u06AF\u0647 \u062F\u0627\u0631\u0646\u062F.",
      functional: "\u062A\u0631\u062C\u06CC\u062D\u0627\u062A \u0633\u0627\u06CC\u062A",
      functionalHelp: "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u0634\u0645\u0627 \u0631\u0627 \u0628\u0631\u0627\u06CC \u0628\u0627\u0632\u062F\u06CC\u062F \u0628\u0639\u062F\u06CC \u0646\u06AF\u0647 \u0645\u06CC\u200C\u062F\u0627\u0631\u062F.",
      functionalDetail: "\u0628\u0631\u0627\u06CC \u0646\u0645\u0648\u0646\u0647\u060C \u062F\u0631 \u0628\u0627\u0632\u062F\u06CC\u062F \u0628\u0639\u062F\u06CC \u0633\u0627\u06CC\u062A \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u062F \u0628\u0647 \u0632\u0628\u0627\u0646\u06CC \u06A9\u0647 \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0631\u062F\u0647\u200C\u0627\u06CC\u062F \u0628\u0627\u0632 \u0634\u0648\u062F.",
      analytics: "\u0622\u0645\u0627\u0631 \u0628\u0627\u0632\u062F\u06CC\u062F",
      analyticsHelp: "\u0646\u0634\u0627\u0646 \u0645\u06CC\u200C\u062F\u0647\u062F \u0647\u0631 \u0635\u0641\u062D\u0647 \u0686\u0646\u062F \u0628\u0627\u0631 \u0628\u0627\u0632 \u0634\u062F\u0647 \u0627\u0633\u062A.",
      analyticsDetail: "\u0628\u0631\u0627\u06CC \u0646\u0645\u0648\u0646\u0647\u060C \u0635\u0627\u062D\u0628 \u0633\u0627\u06CC\u062A \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u062F \u0628\u0628\u06CC\u0646\u062F \u06A9\u062F\u0627\u0645 \u0646\u0648\u0634\u062A\u0647\u200C\u0647\u0627 \u0628\u06CC\u0634\u062A\u0631 \u062E\u0648\u0627\u0646\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F.",
      performance: "\u0633\u0631\u0639\u062A \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC",
      performanceHelp: "\u0645\u062F\u062A\u200C\u0632\u0645\u0627\u0646 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u0635\u0641\u062D\u0647\u200C\u0647\u0627 \u0631\u0627 \u0627\u0646\u062F\u0627\u0632\u0647 \u0645\u06CC\u200C\u06AF\u06CC\u0631\u062F.",
      performanceDetail: "\u0627\u06CC\u0646 \u0627\u0646\u062F\u0627\u0632\u0647\u200C\u06AF\u06CC\u0631\u06CC\u200C\u0647\u0627 \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u062F \u0628\u0647 \u0634\u0646\u0627\u0633\u0627\u06CC\u06CC \u0635\u0641\u062D\u0647\u200C\u0647\u0627\u06CC\u06CC \u06A9\u0645\u06A9 \u06A9\u0646\u062F \u06A9\u0647 \u062F\u06CC\u0631 \u0628\u0627\u0632 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F.",
      marketing: "\u062A\u0628\u0644\u06CC\u063A\u0627\u062A \u0628\u0631 \u0627\u0633\u0627\u0633 \u0639\u0644\u0627\u0642\u0647\u200C\u0647\u0627\u06CC\u0645",
      marketingHelp: "\u062A\u0628\u0644\u06CC\u063A\u0627\u062A\u06CC \u0631\u0627 \u06A9\u0647 \u0645\u06CC\u200C\u0628\u06CC\u0646\u06CC\u062F \u0628\u0631 \u0627\u0633\u0627\u0633 \u0639\u0644\u0627\u0642\u0647\u200C\u0647\u0627\u06CC\u062A\u0627\u0646 \u0627\u0646\u062A\u062E\u0627\u0628 \u0645\u06CC\u200C\u06A9\u0646\u062F.",
      marketingDetail: "\u0628\u0631\u0627\u06CC \u0646\u0645\u0648\u0646\u0647\u060C \u0645\u0645\u06A9\u0646 \u0627\u0633\u062A \u062A\u0628\u0644\u06CC\u063A \u06A9\u0627\u0644\u0627\u0647\u0627\u06CC\u06CC \u0631\u0627 \u0628\u0628\u06CC\u0646\u06CC\u062F \u06A9\u0647 \u0634\u0628\u06CC\u0647 \u06A9\u0627\u0644\u0627\u0647\u0627\u06CC \u062F\u06CC\u062F\u0647\u200C\u0634\u062F\u0647\u0654 \u0634\u0645\u0627 \u0647\u0633\u062A\u0646\u062F.",
      poweredBy: "\u0627\u0631\u0627\u0626\u0647\u200C\u0634\u062F\u0647 \u062A\u0648\u0633\u0637 {brand}",
      save: "\u0630\u062E\u06CC\u0631\u0647\u0654 \u0627\u0646\u062A\u062E\u0627\u0628\u200C\u0647\u0627\u06CC\u0645",
      close: "\u0628\u0633\u062A\u0646",
      privacy: "\u0627\u0637\u0644\u0627\u0639\u06CC\u0647\u0654 \u06A9\u0648\u06A9\u06CC\u200C\u0647\u0627",
      language: "\u0632\u0628\u0627\u0646",
      auto: "\u0632\u0628\u0627\u0646 \u062F\u0633\u062A\u06AF\u0627\u0647 (\u062E\u0648\u062F\u06A9\u0627\u0631)",
      saved: "\u0627\u0646\u062A\u062E\u0627\u0628\u200C\u0647\u0627\u06CC \u0634\u0645\u0627 \u0630\u062E\u06CC\u0631\u0647 \u0634\u062F.",
      pending: "\u0627\u0646\u062A\u062E\u0627\u0628\u200C\u0647\u0627\u06CC \u0634\u0645\u0627 \u062F\u0631 \u0627\u06CC\u0646 \u062F\u0633\u062A\u06AF\u0627\u0647 \u0627\u0639\u0645\u0627\u0644 \u0645\u06CC\u200C\u0634\u0648\u062F. \u0633\u0627\u0628\u0642\u0647\u0654 \u0627\u0646\u062A\u062E\u0627\u0628 \u062F\u0631 \u0627\u0646\u062A\u0638\u0627\u0631 \u0627\u0631\u0633\u0627\u0644 \u0627\u0633\u062A.",
      retry: "\u062A\u0644\u0627\u0634 \u062F\u0648\u0628\u0627\u0631\u0647",
      failed: "\u0627\u0646\u062A\u062E\u0627\u0628\u200C\u0647\u0627\u06CC \u0634\u0645\u0627 \u062F\u0631 \u0627\u06CC\u0646 \u0645\u0631\u0648\u0631\u06AF\u0631 \u0627\u0639\u0645\u0627\u0644 \u0645\u06CC\u200C\u0634\u0648\u062F. \u0633\u0631\u0648\u0631 \u0646\u062A\u0648\u0627\u0646\u0633\u062A \u0633\u0627\u0628\u0642\u0647\u0654 \u0627\u0646\u062A\u062E\u0627\u0628 \u0631\u0627 \u0630\u062E\u06CC\u0631\u0647 \u06A9\u0646\u062F."
    },
    zh: {
      title: "\u6211\u7684 Cookie \u504F\u597D\u8BBE\u7F6E",
      bannerTitle: "\u672C\u7F51\u7AD9\u5982\u4F55\u4F7F\u7528 Cookie",
      preferenceTitle: "\u6211\u7684 Cookie \u504F\u597D\u8BBE\u7F6E",
      intro: "\u7ECF\u60A8\u540C\u610F\uFF0C\u672C\u7AD9\u53EF\u4EE5\u8BB0\u4F4F\u60A8\u7684\u8BBE\u7F6E\u3001\u7EDF\u8BA1\u8BBF\u95EE\u6B21\u6570\u3001\u6D4B\u91CF\u7F51\u9875\u52A0\u8F7D\u65F6\u95F4\uFF0C\u6216\u6839\u636E\u60A8\u7684\u5174\u8DA3\u5C55\u793A\u5E7F\u544A\u3002\u60A8\u53EF\u4EE5\u5206\u522B\u9009\u62E9\u5141\u8BB8\u54EA\u4E9B\u7528\u9014\uFF0C\u4E5F\u53EF\u4EE5\u968F\u65F6\u66F4\u6539\u9009\u62E9\u3002",
      memberDisclosure: "\u5982\u679C\u60A8\u5DF2\u767B\u5F55\uFF0C\u7F51\u7AD9\u6240\u6709\u8005\u53EF\u4EE5\u540C\u65F6\u770B\u5230\u60A8\u7684\u8FD9\u9879\u9009\u62E9\u548C\u7528\u6237\u540D\u3002",
      accept: "\u5168\u90E8\u5141\u8BB8",
      reject: "\u62D2\u7EDD\u53EF\u9009 Cookie",
      choose: "\u9009\u62E9\u5141\u8BB8\u7684\u7528\u9014",
      necessary: "\u5FC5\u8981 Cookie \u59CB\u7EC8\u542F\u7528\u3002\u9996\u6B21\u8BBF\u95EE\u65F6\uFF0C\u53EF\u9009\u7C7B\u522B\u9ED8\u8BA4\u5173\u95ED\u3002\u5F00\u542F\u4F60\u9700\u8981\u7684\u7C7B\u522B\uFF0C\u7136\u540E\u9009\u62E9\u201C\u4FDD\u5B58\u6211\u7684\u9009\u62E9\u201D\u3002",
      on: "\u5DF2\u5F00\u542F",
      off: "\u5DF2\u5173\u95ED",
      example: "\u793A\u4F8B",
      alwaysActive: "\u59CB\u7EC8\u5F00\u542F",
      essential: "\u5FC5\u8981 Cookie",
      essentialHelp: "\u5E2E\u52A9\u7F51\u7AD9\u63D0\u4F9B\u767B\u5F55\u8D26\u6237\u7B49\u57FA\u672C\u529F\u80FD\u3002",
      essentialDetail: "\u4F8B\u5982\uFF0C\u5F53\u60A8\u5207\u6362\u9875\u9762\u65F6\uFF0C\u8FD9\u7C7B Cookie \u53EF\u4EE5\u5E2E\u52A9\u60A8\u4FDD\u6301\u767B\u5F55\u72B6\u6001\u3002",
      functional: "\u7F51\u7AD9\u504F\u597D",
      functionalHelp: "\u8BB0\u4F4F\u60A8\u7684\u8BBE\u7F6E\uFF0C\u4F9B\u4E0B\u6B21\u8BBF\u95EE\u65F6\u4F7F\u7528\u3002",
      functionalDetail: "\u4F8B\u5982\uFF0C\u4E0B\u6B21\u8BBF\u95EE\u65F6\uFF0C\u7F51\u7AD9\u53EF\u4EE5\u4F7F\u7528\u60A8\u4E0A\u6B21\u9009\u62E9\u7684\u8BED\u8A00\u3002",
      analytics: "\u8BBF\u95EE\u7EDF\u8BA1",
      analyticsHelp: "\u7EDF\u8BA1\u6BCF\u4E2A\u9875\u9762\u88AB\u6253\u5F00\u7684\u6B21\u6570\u3002",
      analyticsDetail: "\u4F8B\u5982\uFF0C\u7F51\u7AD9\u8FD0\u8425\u8005\u53EF\u4EE5\u4E86\u89E3\u54EA\u4E9B\u6587\u7AE0\u9605\u8BFB\u91CF\u6700\u9AD8\u3002",
      performance: "\u9875\u9762\u52A0\u8F7D\u901F\u5EA6",
      performanceHelp: "\u6D4B\u91CF\u6253\u5F00\u9875\u9762\u9700\u8981\u591A\u957F\u65F6\u95F4\u3002",
      performanceDetail: "\u8FD9\u4E9B\u6D4B\u91CF\u7ED3\u679C\u53EF\u4EE5\u5E2E\u52A9\u627E\u51FA\u52A0\u8F7D\u7F13\u6162\u7684\u9875\u9762\u3002",
      marketing: "\u6309\u5174\u8DA3\u5C55\u793A\u5E7F\u544A",
      marketingHelp: "\u6839\u636E\u60A8\u7684\u5174\u8DA3\u9009\u62E9\u8981\u5C55\u793A\u7684\u5E7F\u544A\u3002",
      marketingDetail: "\u4F8B\u5982\uFF0C\u60A8\u53EF\u80FD\u4F1A\u770B\u5230\u4E0E\u60A8\u6D4F\u89C8\u8FC7\u7684\u5546\u54C1\u76F8\u4F3C\u7684\u4EA7\u54C1\u5E7F\u544A\u3002",
      poweredBy: "\u7531 {brand} \u63D0\u4F9B",
      save: "\u4FDD\u5B58\u6211\u7684\u9009\u62E9",
      close: "\u5173\u95ED",
      privacy: "Cookie \u4F7F\u7528\u8BF4\u660E",
      language: "\u8BED\u8A00",
      auto: "\u8BBE\u5907\u8BED\u8A00\uFF08\u81EA\u52A8\uFF09",
      saved: "\u5DF2\u4FDD\u5B58\u60A8\u7684\u9009\u62E9\u3002",
      pending: "\u60A8\u7684\u9009\u62E9\u5DF2\u5728\u6B64\u8BBE\u5907\u4E0A\u751F\u6548\uFF0C\u8BB0\u5F55\u6B63\u5728\u7B49\u5F85\u53D1\u9001\u3002",
      retry: "\u91CD\u8BD5",
      failed: "\u60A8\u7684\u9009\u62E9\u5DF2\u5728\u6B64\u6D4F\u89C8\u5668\u4E2D\u751F\u6548\uFF0C\u4F46\u670D\u52A1\u5668\u672A\u80FD\u4FDD\u5B58\u8BB0\u5F55\u3002"
    }
  };
  const languageNames = {
    es: "Espa\xF1ol",
    tr: "T\xFCrk\xE7e",
    en: "English",
    ru: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439",
    de: "Deutsch",
    fr: "Fran\xE7ais",
    el: "\u0395\u03BB\u03BB\u03B7\u03BD\u03B9\u03BA\u03AC",
    az: "Az\u0259rbaycanca",
    tk: "T\xFCrkmen\xE7e",
    ar: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
    fa: "\u0641\u0627\u0631\u0633\u06CC",
    zh: "\u7B80\u4F53\u4E2D\u6587"
  };
  const source = document.currentScript;
  if (!source || window.EngellektuelConsent) return;
  const config = {...source.dataset,credits:'1'};
  const preview = config.preview === "true" && config.endpoint === void 0 && config.engSiteKey === void 0;
  if (!preview && !config.endpoint) return;
  function webUrl(value) {
    try {
      const url = new URL(value, document.baseURI);
      if (/^https?:$/.test(url.protocol) && !url.username && !url.password) return url;
    } catch (_) {
    }
    return null;
  }
  const endpoint = preview ? null : webUrl(config.endpoint);
  function configuredMemberRelay(value) {
    if (config.preview === "true" || !value || !/^(?:\/(?!\/)|https?:\/\/)/i.test(value) || /[\\\s#]/.test(value)) return null;
    try {
      const url = new URL(value, location.origin);
      const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
      if (url.origin === location.origin && !url.username && !url.password && (url.protocol === "https:" || url.protocol === "http:" && local)) return url;
    } catch (_) {
    }
    return null;
  }
  const memberRelay = configuredMemberRelay(config.memberEndpoint);
  const policy = (config.policy || (preview ? "preview" : "")).trim();
  const uuidPattern = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
  const central = config.engSiteKey !== void 0;
  if (!preview && !endpoint || !policy || policy.length > 100) return;
  let branded = false;
  if (central) {
    const provider = source.src && webUrl(source.src);
    const localClient = provider && provider.origin === location.origin && endpoint.origin === "https://engellektuel.com";
    if (!uuidPattern.test(config.engSiteKey) || !provider || (!localClient && provider.origin !== endpoint.origin) || endpoint.hash) return;
    const legacy = provider.pathname === "/engellektuel-consent.js" && !endpoint.search && endpoint.pathname === "/api/central/c/" + config.engSiteKey + "/events";
    branded = (localClient || (provider.pathname === "/" && provider.search === "?eng_widget_asset=engellektuel-consent.js")) && endpoint.pathname === "/" && endpoint.search === "?eng_widget_api=events&site=" + config.engSiteKey;
    if (!branded && !legacy) return;
  } else if (!preview && endpoint.origin !== location.origin) return;
  if (!window.crypto || !crypto.getRandomValues || !preview && !window.fetch) return;
  const privacy = preview ? ((_a = config.privacy) == null ? void 0 : _a.startsWith("#")) ? { href: config.privacy } : webUrl(config.privacy) : config.privacy && webUrl(config.privacy);
  const receiptNamespace = branded && ["engellektuel.com", "www.engellektuel.com"].includes(endpoint.hostname) ? "https://erisim-dugmesi-aykan.__CONTACT_HANDLE__.chatgpt.site/api/central/c/" + config.engSiteKey + "/events" : endpoint == null ? void 0 : endpoint.href;
  const key = preview ? "engellektuel.preview.consent" : central ? "engellektuel.central.consent.v1:" + receiptNamespace : "engellektuel.consent.v1:" + endpoint.pathname + endpoint.search;
  const pendingPrefix = key + ":event:";
  const lifetime = 180 * 864e5;
  const inMemory = /* @__PURE__ */ new Map();
  const running = /* @__PURE__ */ new Set();
  const started = /* @__PURE__ */ new WeakSet();
  let waitingForScript = false;
  let refreshing = false;
  let flushing = false;
  let retryTimer;
  let retryDelay = 2e3;
  let updateUI = function() {
  };
  let openPanel = function() {
    openRequested = true;
  };
  let openRequested = false;
  const handled = ["accepted", "rejected", "custom", "withdrawn"];
  const allCategories = ["functional", "analytics", "performance", "marketing"];
  let categories = [];
  function refreshPurposes() {
    var _a2;
    const configuredCategories = /* @__PURE__ */ new Set();
    for (const script of document.querySelectorAll('script[type="text/plain"][data-eng-consent]')) {
      const purpose = ((_a2 = script.dataset) == null ? void 0 : _a2.engConsent) || script.getAttribute("data-eng-consent");
      if (allCategories.includes(purpose)) configuredCategories.add(purpose);
    }
    categories = allCategories.filter((purpose) => configuredCategories.has(purpose));
  }
  refreshPurposes();
  function freshId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = bytes[6] & 15 | 64;
    bytes[8] = bytes[8] & 63 | 128;
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
  }
  function read(name) {
    var _a2;
    if (preview) return (_a2 = inMemory.get(name)) != null ? _a2 : null;
    if (inMemory.has(name)) return inMemory.get(name);
    try {
      const temporary = sessionStorage.getItem(name);
      if (temporary !== null) return JSON.parse(temporary);
    } catch (_) {
    }
    try {
      const raw = localStorage.getItem(name);
      if (raw !== null) return JSON.parse(raw);
    } catch (_) {
    }
    return null;
  }
  function write(name, value) {
    if (preview) {
      inMemory.set(name, value);
      return true;
    }
    try {
      localStorage.setItem(name, JSON.stringify(value));
      inMemory.delete(name);
      try {
        sessionStorage.removeItem(name);
      } catch (_) {
      }
      return true;
    } catch (_) {
      try {
        localStorage.removeItem(name);
      } catch (_2) {
      }
      try {
        sessionStorage.setItem(name, JSON.stringify(value));
      } catch (_2) {
      }
      inMemory.set(name, value);
      return false;
    }
  }
  function remove(name) {
    inMemory.delete(name);
    if (preview) return;
    try {
      localStorage.removeItem(name);
    } catch (_) {
    }
    try {
      sessionStorage.removeItem(name);
    } catch (_) {
    }
  }
  function validChoice(event) {
    if (!event || typeof event.eventId !== "string" || typeof event.receiptId !== "string" || !uuidPattern.test(event.eventId) || !uuidPattern.test(event.receiptId) || !handled.includes(event.action) || event.policyVersion !== policy) return false;
    const legacy = event.functional === void 0 && event.performance === void 0;
    const recorded = legacy ? ["analytics", "marketing"] : allCategories;
    if (!recorded.every((purpose) => typeof event[purpose] === "boolean")) return false;
    if (event.action === "accepted") return recorded.every((purpose) => event[purpose]);
    return event.action === "custom" || !recorded.some((purpose) => event[purpose]);
  }
  function current() {
    const record = read(key);
    if (record && validChoice(record.event) && Number.isSafeInteger(record.expires) && record.expires > Date.now() && ["saved", "pending", "failed"].includes(record.delivery)) return record;
    return null;
  }
  function supported(tag) {
    if (typeof tag !== "string") return "";
    const code = tag.toLowerCase().split(/[-_]/)[0];
    return Object.prototype.hasOwnProperty.call(languageNames, code) ? code : "";
  }
  function selectedLanguage() {
    const choice = read(key + ":language") || config.language;
    return choice === "auto" ? "auto" : supported(choice) || "tr";
  }
  function language() {
    const choice = selectedLanguage();
    if (choice !== "auto") return choice;
    const candidates = [...navigator.languages || [], navigator.language];
    return candidates.map(supported).find(Boolean) || "en";
  }
  function pending() {
    const names = new Set(inMemory.keys());
    for (const storageName of ["localStorage", "sessionStorage"]) {
      try {
        const storage = window[storageName];
        for (let index = 0; index < storage.length; index++) {
          const name = storage.key(index);
          if (name && name.startsWith(pendingPrefix)) names.add(name);
        }
      } catch (_) {
      }
    }
    const entries = [];
    for (const name of names) {
      if (!name.startsWith(pendingPrefix)) continue;
      const item = read(name);
      if (!item || !validChoice(item.event) || !Number.isSafeInteger(item.time) || item.time + lifetime <= Date.now()) remove(name);
      else entries.push(item);
    }
    return entries.sort((a, b) => a.time - b.time);
  }
  function runScripts(record) {
    if (preview || waitingForScript || refreshing || !record || record.delivery !== "saved") return;
    const selector = 'script[type="text/plain"][data-eng-consent]';
    for (const inert of document.querySelectorAll(selector)) {
      const purpose = inert.dataset.engConsent;
      if (!categories.includes(purpose) || record.event[purpose] !== true || started.has(inert)) continue;
      started.add(inert);
      const active = document.createElement("script");
      for (const attr of inert.attributes) {
        if (!["type", "src", "data-src", "data-eng-consent", "id"].includes(attr.name)) {
          active.setAttribute(attr.name, attr.value);
        }
      }
      const address = inert.getAttribute("data-src") || inert.getAttribute("src");
      if (address) {
        const url = webUrl(address);
        if (!url) continue;
        active.async = inert.hasAttribute("async");
        active.src = url.href;
        if (!active.async) {
          waitingForScript = true;
          const next = () => {
            waitingForScript = false;
            runScripts(current());
          };
          active.addEventListener("load", next, { once: true });
          active.addEventListener("error", next, { once: true });
        }
      } else {
        active.textContent = inert.textContent;
      }
      if (inert.nonce) active.nonce = inert.nonce;
      running.add(purpose);
      inert.after(active);
      if (waitingForScript) return;
    }
  }
  function reloadIfRevoked(record) {
    if (!refreshing && Array.from(running).some((purpose) => !record || !record.event[purpose])) {
      refreshing = true;
      return true;
    }
    return false;
  }
  function synchronize() {
    const record = current();
    if (reloadIfRevoked(record)) {
      location.reload();
      return;
    }
    runScripts(record);
    updateUI();
  }
  function send(event) {
    return fetch(endpoint.href, {
      method: "POST",
      mode: central ? "cors" : "same-origin",
      credentials: "omit",
      referrerPolicy: "origin",
      redirect: "error",
      cache: "no-store",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(event)
    });
  }
  function acknowledged(response) {
    return (response == null ? void 0 : response.ok) && (response.status === 204 || /^application\/json(?:\s*;|$)/i.test(response.headers.get("content-type") || ""));
  }
  function retryLater() {
    if (retryTimer || navigator.onLine === false) return;
    retryTimer = setTimeout(() => {
      retryTimer = null;
      flush();
    }, retryDelay);
    retryDelay = Math.min(retryDelay * 2, 6e4);
  }
  function finishDelivery(event, saved) {
    const record = current();
    if (record && record.event.eventId === event.eventId) {
      record.delivery = saved ? "saved" : "failed";
      write(key, record);
    }
    remove(pendingPrefix + event.eventId);
    if (saved) retryDelay = 2e3;
    synchronize();
  }
  const relayTimeout = 3e3;
  async function deliverFresh(item) {
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    let timer;
    let saved = false;
    try {
      const request = fetch(memberRelay.href, {
        method: "POST",
        mode: "same-origin",
        credentials: "same-origin",
        redirect: "error",
        cache: "no-store",
        referrerPolicy: "same-origin",
        keepalive: true,
        signal: controller == null ? void 0 : controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item.event)
      });
      const timeout = new Promise((resolve) => {
        timer = setTimeout(() => {
          controller == null ? void 0 : controller.abort();
          resolve(null);
        }, relayTimeout);
      });
      const response = await Promise.race([request, timeout]);
      saved = acknowledged(response);
    } catch (_) {
    } finally {
      clearTimeout(timer);
    }
    if (saved) {
      finishDelivery(item.event, true);
      return;
    }
    const itemKey = pendingPrefix + item.event.eventId;
    if (!read(itemKey)) return;
    write(itemKey, { event: item.event, time: item.time });
    await flush();
  }
  async function drain() {
    for (const item of pending()) {
      const event = item.event;
      const itemKey = pendingPrefix + event.eventId;
      const queued = read(itemKey);
      if (!queued) continue;
      if (Math.min(queued.relayUntil || 0, queued.time + relayTimeout + 1e3) > Date.now()) continue;
      let response;
      try {
        response = await send(event);
      } catch (_) {
        retryLater();
        return;
      }
      if (!response.ok && ![400, 403, 404, 409, 410, 415, 422].includes(response.status)) {
        retryLater();
        return;
      }
      finishDelivery(event, acknowledged(response));
    }
  }
  async function flush() {
    if (preview || flushing) return;
    flushing = true;
    try {
      if (navigator.locks && navigator.locks.request) await navigator.locks.request(key, drain);
      else await drain();
    } finally {
      flushing = false;
      if (pending().length) retryLater();
    }
  }
  function save(choices, requested) {
    const previous = current();
    const withdrawing = previous && categories.some((purpose) => previous.event[purpose] === true) && !categories.some((purpose) => choices[purpose]);
    const event = {
      eventId: freshId(),
      receiptId: previous ? previous.event.receiptId : freshId(),
      action: withdrawing ? "withdrawn" : requested,
      functional: choices.functional,
      analytics: choices.analytics,
      performance: choices.performance,
      marketing: choices.marketing,
      policyVersion: policy
    };
    const time = Date.now();
    if (preview) {
      write(key, { event, expires: time + lifetime, delivery: "saved" });
      updateUI();
      source.dispatchEvent(new CustomEvent("engellektuel:preview-choice", {
        bubbles: true,
        detail: { action: event.action, ...choices }
      }));
      return;
    }
    const item = { event, time };
    if (memberRelay && navigator.onLine !== false) item.relayUntil = time + relayTimeout + 1e3;
    write(pendingPrefix + event.eventId, item);
    const record = { event, expires: time + lifetime, delivery: "pending" };
    write(key, record);
    const delivery = item.relayUntil ? deliverFresh(item) : flush();
    if (reloadIfRevoked(record)) {
      try {
        sessionStorage.setItem(key + ":returnFocus", "1");
      } catch (_) {
      }
      const reload = () => location.reload();
      const timer = setTimeout(reload, 800);
      delivery.finally(() => {
        clearTimeout(timer);
        reload();
      });
    }
    updateUI();
  }
  window.EngellektuelConsent = Object.freeze({ open: () => openPanel() });
  if (central) source.dataset.engConsentReady = "true";
  window.addEventListener("online", flush);
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) synchronize();
    if (event.key === key + ":language") updateUI();
    if (event.key && event.key.startsWith(pendingPrefix) && event.newValue) flush();
  });
  window.addEventListener("languagechange", () => updateUI());
  window.addEventListener("pageshow", () => {
    synchronize();
    flush();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      synchronize();
      flush();
    }
  });
  document.addEventListener("click", (event) => {
    const target = event.target.closest && event.target.closest("[data-eng-consent-open]");
    if (target) {
      event.preventDefault();
      openPanel();
    }
  });
  function mount() {
    refreshPurposes();
    const host = document.createElement("div");
    host.setAttribute("data-eng-consent-ui", "");
    if (preview) host.setAttribute("data-eng-preview", "");
    const root = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    if (source.nonce) style.nonce = source.nonce;
    style.textContent = `
      :host { all:initial; color-scheme:light; }
      *,*::before,*::after { box-sizing:border-box; }
      [hidden] { display:none !important; }
      .dock,.modal { --iris:#4b41bd; --ink:#18243a; --muted:#4d5b70; --line:#d9e0e9; --tint:#edf1ff; color:var(--ink); color-scheme:light; font:400 16px/1.45 Inter,system-ui,"Segoe UI",Arial,sans-serif; letter-spacing:normal; text-align:start; }
      h2,p { margin:0; }
      h2 { font-size:1.38em; line-height:1.18; letter-spacing:-.035em; font-weight:730; }
      button,select,input,summary { font:inherit; }
      button,summary,a,label { touch-action:manipulation; }
      [dir=rtl] h2 { letter-spacing:normal; }
      button { color:inherit; cursor:pointer; }
      a { color:#263ac2; text-underline-offset:2px; }
      button:focus-visible,a:focus-visible,summary:focus-visible,select:focus-visible,input:focus-visible { outline:3px solid #3449dc; outline-offset:3px; }
      .dock { --stack:0px; position:fixed; left:max(20px,env(safe-area-inset-left)); bottom:calc(max(20px,env(safe-area-inset-bottom)) + var(--stack)); z-index:2147483638; display:flex; flex-direction:column; align-items:flex-start; gap:8px; width:max-content; max-width:calc(100% - 40px); pointer-events:none; }
      .dock[data-shared-left] { --stack:72px; }
      .dock[dir=rtl] { align-items:flex-end; }
      .dock > * { pointer-events:auto; }
      .card,.modal { background:#fff; border:1px solid #dbe1e9; border-radius:18px; box-shadow:0 12px 42px #101b3129,0 3px 12px #15294314; }
      .card { width:470px; max-width:100%; max-height:calc(100vh - 112px - var(--stack)); max-height:calc(100dvh - 112px - var(--stack)); padding:19px 22px 13px; overflow:auto; overscroll-behavior:contain; }
      .header,.header-tools { display:flex; gap:10px; align-items:center; justify-content:space-between; }
      .header h2 { min-width:0; overflow-wrap:anywhere; }
      .header-tools { flex:none; gap:4px; }
      .intro,.instruction { margin-block:9px 10px; }
      .notice { display:inline-flex; align-items:center; min-height:44px; margin:0 0 5px; }
      .close { display:grid; place-items:center; width:44px; height:44px; font-size:25px; font-weight:400; line-height:1; color:var(--ink); background:white; border:1px solid var(--line); border-radius:10px; }
      .close:hover { background:#f2f5f9; }
      .actions { display:grid; gap:8px; grid-template-columns:repeat(3,minmax(0,1fr)); margin-block:12px 0; }
      .action,.retry { display:grid; place-items:center; min-height:44px; padding:7px 9px; line-height:1.25; font-weight:650; font-size:.91em; overflow-wrap:anywhere; background:#fff; color:var(--iris); border:1px solid var(--iris); border-radius:10px; }
      .action:hover,.retry:hover { background:var(--tint); }
      .brand { text-align:center; margin-block:10px 0; font-size:.84em; color:#505563; }
      .brand a { display:inline-flex; align-items:center; gap:7px; min-height:44px; max-width:100%; padding:2px 4px; border-radius:4px; color:inherit; text-decoration:none; text-align:start; }
      .brand img { width:24px; height:24px; flex:none; }
      .brand-lockup { display:flex; min-width:0; flex-direction:column; gap:2px; line-height:1.08; }
      .brand b { font-weight:700; color:#263ac2; text-decoration:underline; text-underline-offset:2px; overflow-wrap:anywhere; }
      .brand-slogan { display:block; max-width:100%; color:#505563; font-size:.92em; line-height:1.3; font-style:normal; overflow-wrap:anywhere; }
      .brand-slogan.is-changing { animation: brand-slogan-in .42s ease-out both; }
      @keyframes brand-slogan-in { from { opacity:0; transform:translateY(3px); } to { opacity:1; transform:translateY(0); } }
      .brand a:hover,.brand a:focus-visible { color:#182785; }
      .brand a:hover b { color:#182785; }
      @media (prefers-reduced-motion: reduce) { .brand-slogan.is-changing { animation:none; } }
      .toggle { position:relative; display:grid; place-items:center; width:58px; height:58px; padding:10px; border:3px solid white; border-radius:50%; color:white; background:var(--iris); box-shadow:0 4px 16px #18132f42; }
      .toggle svg { width:30px; height:30px; }
      .toggle[aria-expanded=true] { border:5px double #69f1d3; }
      .toggle[aria-expanded=true]::after { content:""; position:absolute; inset:-6px; border:1px solid #164e46; border-radius:inherit; pointer-events:none; }
      .toggle:focus-visible { outline:3px solid white; outline-offset:2px; box-shadow:0 0 0 6px #18234e; }
      .sr-only { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
      .category-icon,.switch-thumb { display:grid; place-items:center; }
      .category-icon svg { width:20px; height:20px; }
      .modal { position:fixed; inset:0; margin:auto; padding:0; width:min(620px,calc(100% - 36px)); max-width:100%; max-height:calc(100vh - 40px); max-height:min(86dvh,820px); overflow:hidden; }
      .modal:not([open]) { display:none; }
      .modal[open] { display:flex; flex-direction:column; }
      .modal::backdrop,.veil { background:#15213391; }
      .veil { position:fixed; inset:0; z-index:2147483645; }
      .modal.fallback[open] { z-index:2147483646; height:fit-content; }
      .modal-head,.modal-foot { flex:none; background:#fff; padding:16px 24px; }
      .modal-head { border-bottom:1px solid #e0e5ed; }
      .modal-body { min-height:0; overflow:auto; overscroll-behavior:contain; padding:4px 24px 8px; scrollbar-gutter:stable; }
      .modal-foot { border-top:1px solid #dce2eb; padding-block:14px 12px; }
      .modal-foot .actions { margin:0; }
      .modal-foot .save-selection { color:white; background:var(--iris); }
      .modal-foot .save-selection:hover { background:#36308e; }
      .modal-foot .brand { margin-top:8px; }
      .rows { display:grid; gap:8px; margin-block:10px; }
      .row { border:1px solid var(--line); border-radius:14px; background:white; }
      .row:has(.switch input:checked) { border-color:#978ed4; background:#f6f8ff; }
      .category-head { display:grid; align-items:center; grid-template-columns:auto minmax(0,1fr) auto; gap:10px; padding:10px 12px 5px; min-height:56px; }
      label.category-head { cursor:pointer; }
      .category-icon { align-self:start; width:36px; height:36px; border-radius:11px; color:#394964; background:#f2f5f9; }
      .row:has(input:checked) .category-icon { color:var(--iris); background:var(--tint); }
      .category-copy { min-width:0; }
      .category-title,.category-help { display:block; overflow-wrap:anywhere; }
      .category-title { font-size:1em; font-weight:665; line-height:1.3; }
      .category-help { margin-block-start:3px; color:var(--muted); font-size:.875em; line-height:1.4; }
      .examples { margin-inline:58px 12px; }
      .examples summary { display:list-item; width:fit-content; min-height:44px; padding-block:12px 9px; color:var(--iris); cursor:pointer; font-size:.84em; line-height:1.4; }
      .examples summary:focus-visible { border-radius:4px; }
      .examples p { margin-block:0 12px; color:var(--muted); font-size:.875em; }
      .always { max-width:8em; text-align:end; overflow-wrap:anywhere; font-size:.8em; font-weight:650; color:var(--muted); }
      .switch { display:grid; position:relative; justify-items:center; gap:3px; min-width:54px; min-height:44px; align-content:center; }
      .switch input { position:absolute; inset:0; margin:0; width:100%; height:100%; opacity:0; cursor:pointer; }
      .track { pointer-events:none; position:relative; width:54px; height:30px; border:1px solid #738197; border-radius:999px; color:#46556b; background:#edf0f4; }
      .switch-thumb { position:absolute; inset-block-start:2px; inset-inline-start:2px; width:24px; height:24px; border:1px solid #78859a; border-radius:50%; background:white; }
      .switch-thumb svg { width:15px; height:15px; stroke-width:2.2; }
      .track::after { content:""; position:absolute; inset-block-start:50%; inset-inline-end:8px; width:8px; height:8px; border:1.5px solid currentColor; border-radius:50%; transform:translateY(-50%); }
      .switch input:checked + .track { color:white; background:var(--iris); border-color:var(--iris); }
      .switch input:checked + .track .switch-thumb { inset-inline-start:auto; inset-inline-end:2px; color:var(--iris); border-color:white; }
      .switch input:checked + .track::after { inset-inline-end:auto; inset-inline-start:12px; width:2px; height:9px; border:0; border-radius:1px; background:currentColor; }
      .switch input:focus-visible + .track { outline:3px solid #3449dc; outline-offset:3px; }
      .switch-state { pointer-events:none; color:var(--muted); font-size:.75em; line-height:1.2; font-weight:620; }
      .state-on,.switch input:checked ~ .switch-state .state-off { display:none; }
      .switch input:checked ~ .switch-state .state-on { display:inline; color:var(--iris); }
      .message,.status { font-size:.87em; }
      .message { max-width:min(420px,80vw); padding:6px 10px; margin-bottom:5px; border:1px solid #c8d0dc; background:white; border-radius:6px; text-align:center; }
      .message:empty,.status:empty { display:none; }
      .status { margin-block:8px; }
      .retry { display:inline-block; min-height:44px; margin-block:4px 10px; }
      @media(max-width:570px) {
        .dock { left:max(12px,env(safe-area-inset-left)); bottom:calc(max(12px,env(safe-area-inset-bottom)) + var(--stack)); max-width:calc(100% - 24px); }
        .card { padding:13px 14px 11px; }
        .modal { width:calc(100% - 12px); max-height:calc(100vh - 16px); max-height:calc(100dvh - 16px); }
        .modal-head,.modal-foot { padding:10px 13px; }
        .modal-body { padding:3px 13px; }
        .actions { gap:5px; }
        .action { padding:7px 4px; font-size:.84em; }
        .category-head { gap:8px; padding-inline:9px; }
        .category-icon { width:30px; height:30px; border-radius:8px; }
        .examples { margin-inline:47px 9px; }
        .always { max-width:5.5em; }
      }
      @media(max-width:480px) and (min-height:480px) {
        .actions { grid-template-columns:1fr; }
        .action { font-size:.92em; }
      }
      @media(max-height:420px) {
        .modal { max-height:calc(100vh - 8px); max-height:calc(100dvh - 8px); }
        .modal-head,.modal-foot { padding-block:5px; }
        .modal-foot .brand { margin-top:2px; }
      }
      @media(forced-colors:active) {
        .action,.toggle,.card,.modal,.row { border:1px solid ButtonText; }
        .toggle[aria-expanded=true] { border:5px double Highlight; }
        .toggle[aria-expanded=true]::after { border-color:ButtonText; }
        .track,.switch-thumb { forced-color-adjust:none; color:ButtonText; border-color:ButtonText; background:Canvas; }
        .switch input:checked + .track { color:HighlightText; border-color:Highlight; background:Highlight; }
        .switch input:checked + .track .switch-thumb { color:CanvasText; border-color:Canvas; background:Canvas; }
        .switch input:focus-visible + .track { outline-color:Highlight; }
      }
      .dock .eng-flag-option,.modal .eng-flag-option { min-height:44px; }
      .eng-flag-native[hidden], .eng-flag-picker [hidden] { display:none !important }
.eng-flag-picker {
  display:inline-flex; position:relative; flex:none; align-items:center;
  anchor-scope:--eng-flag-anchor; line-height:1.25; letter-spacing:normal;
}
.eng-flag-picker .eng-flag-trigger {
  anchor-name:--eng-flag-anchor; display:inline-flex; align-items:center; justify-content:center;
  gap:7px; min-width:48px; min-height:44px; margin:0; padding:7px 8px; border-radius:8px;
  color:#32344a; background:#fff; border:1px solid #bbbdcc; cursor:pointer; box-sizing:border-box; font:inherit;
}
.eng-flag-picker .eng-flag-trigger:hover, .eng-flag-picker .eng-flag-trigger[aria-expanded=true] { background:#f2effe; border-color:#8278b7 }
.eng-flag-picker img.eng-flag-image {
  display:block !important; visibility:visible !important; opacity:1 !important; flex:none;
  width:24px; height:18px; min-width:24px; max-width:none; margin:0; padding:0; border:0;
  object-fit:cover; border-radius:2px; box-shadow:0 0 0 1px #3334; transform:none;
}
.eng-flag-picker img.eng-flag-image[data-flag=tr], .language-choice img.eng-flag-image[data-flag=tr] { height:auto; aspect-ratio:3 / 2; object-fit:contain; }
.eng-flag-picker .eng-flag-caret {
  flex:none; width:6px; height:6px; border-right:1.7px solid currentColor; border-bottom:1.7px solid currentColor;
  transform:translateY(-2px) rotate(45deg);
}
.eng-flag-picker .eng-flag-trigger[aria-expanded=true] .eng-flag-caret { transform:translateY(2px) rotate(225deg) }
.eng-flag-picker .eng-flag-menu {
  display:block; position:fixed; z-index:2147483647; inset:0; margin:auto;
  inline-size:min(15rem,calc(100vw - 24px)); block-size:max-content; max-block-size:min(24rem,70vh);
  max-block-size:min(24rem,70dvh); box-sizing:border-box; overflow:auto; overscroll-behavior:contain;
  padding:4px; background:#fff; color:#242633; border:1px solid #b9b6c8; border-radius:11px;
  box-shadow:0 8px 26px #24203438; font:500 15px/1.3 system-ui,sans-serif; letter-spacing:normal;
}
@supports (position-area:block-end span-inline-start) and (anchor-scope:--eng-flag-anchor) {
  .eng-flag-picker .eng-flag-menu {
    position-anchor:--eng-flag-anchor; position-area:block-end span-inline-start;
    position-try-fallbacks:flip-block,flip-inline,flip-block flip-inline;
    inset:auto; margin:5px 0; justify-self:end;
  }
}
.eng-flag-picker .eng-flag-option {
  position:relative; display:flex; align-items:center; gap:9px; width:100%; min-height:39px; margin:0;
  padding:6px 8px; box-sizing:border-box; border:0; border-radius:6px; text-align:start;
  color:inherit; background:transparent; font:inherit; line-height:1.35; cursor:pointer;
}
.eng-flag-picker .eng-flag-option[aria-selected=true] { background:#eeeaf9; color:#382a72; font-weight:650 }
.eng-flag-picker .eng-flag-option:hover { background:#f2f1f6 }
.eng-flag-picker .eng-flag-option[aria-selected=true]::after { content:""; margin-inline-start:auto; flex:none; width:5px; height:9px; border:solid currentColor; border-width:0 2px 2px 0; transform:rotate(45deg) }
.eng-flag-picker .eng-flag-trigger:focus-visible, .eng-flag-picker .eng-flag-option:focus-visible { outline:3px solid #61439c; outline-offset:-3px }
.eng-flag-picker .eng-flag-name { flex:1; text-align:start; overflow-wrap:anywhere; font:inherit }
.eng-flag-picker .eng-flag-auto { width:24px; height:20px; display:grid; place-items:center; flex:none; font:600 20px/1 system-ui,sans-serif }
@media(forced-colors:active) {
  .eng-flag-picker .eng-flag-option[aria-selected=true] { border:1px solid Highlight }
  .eng-flag-picker img.eng-flag-image { outline:1px solid CanvasText }
}

    `;
    root.append(style);
    function el(tag, parent, cls) {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      parent.append(node);
      return node;
    }
    const icons = {
      cookie: '<path d="M20.8 12.2a9 9 0 1 1-9-9.1 5 5 0 0 0 5.3 5.4 4 4 0 0 0 3.7 3.7Z"/><circle cx="8" cy="10" r="1"/><circle cx="11" cy="16" r="1"/><circle cx="15" cy="12" r=".7"/>',
      power: '<path d="M12 2.5v9m5-6.5a8.5 8.5 0 1 1-10 0"/>',
      essential: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
      functional: '<path d="M4 7h6m4 0h6M4 17h9m4 0h3"/><circle cx="12" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
      analytics: '<path d="M4 4v16h17M8 15v-3m5 3V8m5 7v-5"/>',
      performance: '<path d="M4 18a9 9 0 1 1 16 0H4Zm8-5 4-4"/><circle cx="12" cy="14" r="1"/>',
      marketing: '<path d="m3 10 14-5v14L3 14v-4Zm4 5 2 5h3l-2-4m10-6 2-1m-2 5 2 1"/>'
    };
    function putIcon(node, name) {
      node.insertAdjacentHTML("beforeend", '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + "</svg>");
    }
    const copy = [];
    function localize(node, word) {
      copy.push([node, word]);
      return node;
    }
    function button(parent, cls, word) {
      const node = el("button", parent, cls);
      node.type = "button";
      return word ? localize(node, word) : node;
    }
    function heading(parent, word, id) {
      const text = localize(el("h2", parent), word);
      text.id = id;
      text.tabIndex = -1;
      return text;
    }
    function closeButton(parent) {
      const close = button(parent, "close");
      close.textContent = "\xD7";
      return close;
    }
    function notice(parent) {
      if (memberRelay) localize(el("p", parent, "instruction"), "memberDisclosure");
      if (privacy && !(preview && window.isPolicy)) {
        let a = localize(el("a", parent, "notice"), "privacy");
        a.href = privacy.href;
        a.target = "_blank";
        a.rel = "noopener";
      }
    }
    const brands = [];
    const slogans = {
      "tr": "Daha Eri\u015Filebilir Bir Dijital D\xFCnya",
      "en": "A More Accessible Digital World",
      "de": "Eine barrierefreiere digitale Welt",
      "fr": "Un monde num\xE9rique plus accessible",
      "ru": "\u0411\u043E\u043B\u0435\u0435 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B\u0439 \u0446\u0438\u0444\u0440\u043E\u0432\u043E\u0439 \u043C\u0438\u0440",
      "az": "Daha \u0259l\xE7atan r\u0259q\u0259msal d\xFCnya",
      "tk": "Has el\xFDeterli sanly d\xFCn\xFD\xE4",
      "el": "\u0388\u03BD\u03B1\u03C2 \u03C0\u03B9\u03BF \u03C0\u03C1\u03BF\u03C3\u03B2\u03AC\u03C3\u03B9\u03BC\u03BF\u03C2 \u03C8\u03B7\u03C6\u03B9\u03B1\u03BA\u03CC\u03C2 \u03BA\u03CC\u03C3\u03BC\u03BF\u03C2",
      "zh": "\u66F4\u65E0\u969C\u788D\u7684\u6570\u5B57\u4E16\u754C",
      "ar": "\u0639\u0627\u0644\u0645 \u0631\u0642\u0645\u064A \u064A\u0633\u0647\u0644 \u0627\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u064A\u0647 \u0644\u0644\u062C\u0645\u064A\u0639",
      "fa": "\u062F\u0646\u06CC\u0627\u06CC \u062F\u06CC\u062C\u06CC\u062A\u0627\u0644\u0650 \u062F\u0633\u062A\u0631\u0633\u200C\u067E\u0630\u06CC\u0631\u062A\u0631",
      "es": "Un mundo digital m\xE1s accesible"
    };
    function brand(parent) {
      if(config.credits!=="1") return;
      const line = el("p", parent, "brand");
      const link = el("a", line);
      link.href = "https://www.engellektuel.com";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", "Engellektuel.com");
      const mark = el("img", link);
      mark.alt = "";
      mark.src = "data:image/png;base64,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";
      const label = el("span", link, "brand-lockup");
      const domain = el("b", label);
      domain.dir = "ltr";
      domain.textContent = "Engellektuel.com";
      const slogan = el("span", label, "brand-slogan");
      slogan.setAttribute("aria-hidden", "true");
      brands.push(slogan);
    }
    function showBrandSlogan() {
      const code = language();
      for (const item of brands) {
        item.textContent = slogans[code];
        item.lang = code;
        item.dir = ["ar", "fa"].includes(code) ? "rtl" : "ltr";
      }
    }
    style.textContent += `
.dock,.modal{--iris:#124fc1;--ink:#102c53;--muted:#465b78;--tint:#edf5ff;font-family:Arial,sans-serif}
.switch-thumb{top:2px;left:2px}.switch input:checked+.track .switch-thumb{left:auto;right:2px}.track::after{top:50%;right:8px}.switch input:checked+.track::after{right:auto;left:12px}.switch input{top:0;left:0}.toggle{margin-top:8px}
.card{width:510px;border-radius:22px;box-shadow:0 10px 45px #0f347c30;border:1px solid #c9d8eb;padding:21px 22px 10px}
.header h2{letter-spacing:-.02em;color:#102c53;font-size:22px}
.intro,.instruction{color:#344d6c;line-height:1.5}.intro{margin:14px 0 0}
.action,.action:last-child,.action:nth-child(2){background:#124fc1;color:white;border:1px solid #124fc1;border-radius:10px;min-height:48px}
.card .action:first-child{color:#1245ab;background:white}.action:hover,.card .action:first-child:hover{background:#0c377f;color:white}
.brand{border-top:1px solid #e0e7f0;padding-top:7px}.brand b,.notice{color:#144caf;text-decoration:none}.notice{text-decoration:underline}.actions{margin-top:5px}.brand img{width:33px;height:33px}
.modal{left:0;right:0;top:0;bottom:0;width:640px;max-width:calc(100% - 20px)}.modal .action.save-selection{background:#fff;color:#1046ab}
@media(max-width:570px){.card{padding:15px 15px 7px}.header h2{font-size:19px}.actions{gap:7px}.action{min-height:44px}.modal-foot .actions{grid-template-columns:1fr 1fr}.modal-foot .save-selection{grid-column:1/-1;grid-row:2}}
`;
    style.textContent += `
.dock[data-shared-left]{left:auto;right:20px;--stack:0px;align-items:flex-end}
.dock:not([data-shared-left]){align-items:flex-start}
@media(max-width:570px){.dock[data-shared-left]{right:12px}}
.category-help[hidden]{display:none!important}.category-head{padding:13px 14px}.row .category-copy{align-self:center}
`;
    const dock = el("div", root, "dock");
    const card = el("section", dock, "card");
    card.id = "consent-panel";
    card.setAttribute("aria-labelledby", "consent-title");
    const cardHead = el("div", card, "header");
    const cardTitle = heading(cardHead, "bannerTitle", "consent-title");
    const cardTools = el("div", cardHead, "header-tools");
    const cardLang = el("div", cardTools);
    const cardClose = closeButton(cardTools);
    localize(el("p", card, "intro"), "intro");
    notice(card);
    const cardActions = el("div", card, "actions");
    const customize = button(cardActions, "action", "choose");
    customize.setAttribute("aria-haspopup", "dialog");
    customize.setAttribute("aria-controls", "consent-dialog");
    const cardReject = button(cardActions, "action", "reject");
    const cardAccept = button(cardActions, "action", "accept");
    brand(card);
    const message = el("p", dock, "message");
    message.setAttribute("role", "status");
    const launcher = button(dock, "toggle");
    putIcon(launcher, "cookie");
    localize(el("span", launcher, "sr-only"), "title");
    const veil = el("div", root, "veil");
    veil.hidden = true;
    const modal = el("dialog", root, "modal");
    modal.id = "consent-dialog";
    modal.setAttribute("aria-labelledby", "consent-dialog-title");
    modal.setAttribute("aria-modal", "true");
    const modalHead = el("div", modal, "header modal-head");
    const modalTitle = heading(modalHead, "preferenceTitle", "consent-dialog-title");
    const modalTools = el("div", modalHead, "header-tools");
    const modalLang = el("div", modalTools);
    const modalClose = closeButton(modalTools);
    const body = el("div", modal, "modal-body");
    const instructions = localize(el("p", body, "instruction"), "necessary");
    instructions.id = "consent-choice-help";
    notice(body);
    const rows = el("div", body, "rows");
    const switches = {};
    const examples = [];
    const fieldRows = {};
    for (const purpose of ["essential", ...allCategories]) {
      const row = fieldRows[purpose] = el("div", rows, "row");
      const required = purpose === "essential";
      const head = el(required ? "div" : "label", row, "category-head");
      putIcon(el("span", head, "category-icon"), purpose);
      const description = el("span", head, "category-copy");
      const title = localize(el("strong", description, "category-title"), purpose);
      title.id = "consent-title-" + purpose;
      const help = localize(el("span", description, "category-help"), purpose + "Help");
      help.id = "consent-help-" + purpose;
      if (required) {
        localize(el("span", head, "always"), "alwaysActive");
      } else {
        const control = el("span", head, "switch");
        const input = el("input", control);
        input.type = "checkbox";
        input.setAttribute("role", "switch");
        input.setAttribute("aria-labelledby", title.id);
        input.setAttribute("aria-describedby", help.id);
        const track = el("span", control, "track");
        track.setAttribute("aria-hidden", "true");
        putIcon(el("span", track, "switch-thumb"), "power");
        const state = el("span", control, "switch-state");
        state.setAttribute("aria-hidden", "true");
        localize(el("span", state, "state-off"), "off");
        localize(el("span", state, "state-on"), "on");
        switches[purpose] = input;
      }
      if (!required) {
        const input = switches[purpose];
        input.onchange = () => {
          help.hidden = !input.checked;
        };
        input.onchange();
      }
    }
    function filterRows() {
      refreshPurposes();
      for (const key2 of allCategories) {
        fieldRows[key2].hidden = !categories.includes(key2);
        switches[key2].onchange();
      }
    }
    const status = el("p", body, "status");
    status.setAttribute("role", "status");
    const retry = button(body, "retry", "retry");
    const foot = el("div", modal, "modal-foot");
    const modalActions = el("div", foot, "actions");
    const modalReject = button(modalActions, "action", "reject");
    const confirm = button(modalActions, "action save-selection", "save");
    const modalAccept = button(modalActions, "action", "accept");
    brand(foot);
    showBrandSlogan();
    const langControl = el("div", cardLang);
    const selector = el("select", langControl);
    const automatic = localize(el("option", selector), "auto");
    automatic.value = "auto";
    for (const [code, label] of Object.entries(languageNames)) {
      const option = el("option", selector);
      option.value = code;
      option.lang = code;
      option.dir = "auto";
      option.textContent = label;
    }
    let syncLanguageFlag;
    selector.addEventListener("change", () => {
      write(key + ":language", selector.value);
      updateUI();
    });
    const externalOpener = preview && config.inlineDemo === "true";
    let showCard = !(preview && window.isPolicy) && !externalOpener && !current();
    let editing = false;
    let invoker;
    function openPreferences() {
      var _a2;
      if (editing) return;
      invoker = root.activeElement || document.activeElement;
      filterRows();
      const saved = (_a2 = current()) == null ? void 0 : _a2.event;
      for (const purpose of categories) switches[purpose].checked = (saved == null ? void 0 : saved[purpose]) === true;
      filterRows();
      modalLang.append(langControl);
      editing = true;
      if (typeof modal.showModal === "function") modal.showModal();
      else {
        modal.className = "modal fallback";
        modal.setAttribute("open", "");
        veil.hidden = false;
      }
      body.scrollTop = 0;
      updateUI();
      modalTitle.focus();
    }
    function finish(keepCard) {
      const wasEditing = editing;
      editing = false;
      showCard = keepCard;
      if (wasEditing) {
        if (typeof modal.close === "function") modal.close();
        else modal.removeAttribute("open");
        veil.hidden = true;
        cardLang.append(langControl);
      }
      updateUI();
      const outside = invoker && invoker !== document.body && invoker.isConnected && !host.contains(invoker) && !root.contains(invoker);
      (outside ? invoker : showCard ? customize : launcher).focus();
      invoker = null;
    }
    function dismiss() {
      finish(showCard);
    }
    function decide(action) {
      filterRows();
      const choices = Object.fromEntries(allCategories.map((purpose) => [
        purpose,
        categories.includes(purpose) && (action === "custom" ? switches[purpose].checked : action === "accepted")
      ]));
      save(choices, action === "accepted" && categories.length !== 4 ? "custom" : action);
      finish(false);
    }
    cardReject.onclick = modalReject.onclick = () => decide("rejected");
    cardAccept.onclick = modalAccept.onclick = () => decide("accepted");
    confirm.onclick = () => decide("custom");
    customize.onclick = openPreferences;
    launcher.onclick = () => {
      if (editing || showCard) finish(false);
      else openPreferences();
    };
    cardClose.onclick = () => finish(false);
    modalClose.onclick = dismiss;
    card.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !event.defaultPrevented) {
        event.preventDefault();
        finish(false);
      }
    });
    modal.addEventListener("cancel", (event) => {
      event.preventDefault();
      dismiss();
    });
    modal.addEventListener("keydown", (event) => {
      if (typeof modal.showModal === "function" || event.defaultPrevented) return;
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss();
        return;
      }
      if (event.key !== "Tab") return;
      const items = Array.from(modal.querySelectorAll("button,input,select,summary,a[href]")).filter((item) => !item.disabled && item.getClientRects().length);
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && [first, modalTitle].includes(root.activeElement) || !event.shiftKey && root.activeElement === last) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    });
    retry.onclick = () => {
      const record = current();
      if (!record) return;
      if (record.delivery === "failed") {
        record.delivery = "pending";
        write(pendingPrefix + record.event.eventId, { time: Date.now(), event: record.event });
        write(key, record);
      }
      clearTimeout(retryTimer);
      retryTimer = null;
      flush();
      updateUI();
    };
    updateUI = function() {
      var _a2;
      const lang = language();
      const words = translations[lang];
      dock.lang = modal.lang = lang;
      dock.dir = modal.dir = ["ar", "fa"].includes(lang) ? "rtl" : "ltr";
      for (const [node, word] of copy) node.textContent = words[word];
      showBrandSlogan();
      cardClose.setAttribute("aria-label", words.close);
      modalClose.setAttribute("aria-label", words.close);
      selector.value = selectedLanguage();
      selector.setAttribute("aria-label", words.language);
      if (syncLanguageFlag) syncLanguageFlag();
      const delivery = (_a2 = current()) == null ? void 0 : _a2.delivery;
      status.textContent = delivery && words[delivery] || "";
      retry.hidden = !["failed", "pending"].includes(delivery);
      message.textContent = !editing && !showCard && !retry.hidden ? words[delivery] : "";
      dock.hidden = preview && window.isPolicy || externalOpener;
      launcher.title = words.title;
      launcher.setAttribute("aria-expanded", String(showCard || editing));
      if (showCard && !editing) launcher.removeAttribute("aria-haspopup");
      else launcher.setAttribute("aria-haspopup", "dialog");
      launcher.setAttribute("aria-controls", showCard && !editing ? card.id : modal.id);
      card.hidden = !showCard || editing;
    };
    function placeLauncher() {
      var _a2;
      const widget = document.querySelector("[data-ed-root]");
      const bottomLeft = (widget == null ? void 0 : widget.dataset.edPosition) ? widget.dataset.edPosition.endsWith("left") : Boolean((_a2 = widget == null ? void 0 : widget.shadowRoot) == null ? void 0 : _a2.querySelector(".launcher.left"));
      dock.toggleAttribute("data-shared-left", bottomLeft);
    }
    filterRows();
    openPanel = openPreferences;
    document.body.append(host);
    function coordinatePanels() {
      const panel = document.querySelector("[data-ed-root]")?.shadowRoot?.getElementById("ed-panel");
      if (!panel) return;
      const sync = () => {
        if (panel.hasAttribute("open") && !modal.open) host.style.setProperty("display","none","important");
        else host.style.removeProperty("display");
      };
      new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:["open"]});
      sync();
      window.removeEventListener("erisimdugmesi:ready",coordinatePanels);
    }
    window.addEventListener("erisimdugmesi:ready",coordinatePanels);
    coordinatePanels();
    placeLauncher();
    updateUI();
    if (typeof attachEngFlagPicker === "function") {
      syncLanguageFlag = attachEngFlagPicker(selector, { getLanguage: language, getLabel: () => translations[language()].language });
    }
    if (openRequested) openPreferences();
    try {
      if (!preview && sessionStorage.getItem(key + ":returnFocus")) {
        sessionStorage.removeItem(key + ":returnFocus");
        (editing ? modalTitle : showCard ? cardTitle : launcher).focus();
      }
    } catch (_) {
    }
    const observer = new MutationObserver((changes) => {
      if (changes.some((change) => change.attributeName === "data-ed-position" || [...change.addedNodes, ...change.removedNodes].some((node) => node.nodeType === 1 && node.hasAttribute("data-ed-root")))) placeLauncher();
      if (changes.some((c) => c.attributeName === "data-eng-consent" || c.attributeName === "type" || [...c.addedNodes, ...c.removedNodes].some((n) => n.nodeType === 1 && (n.matches("script[data-eng-consent]") || n.querySelector("script[data-eng-consent]"))))) {
        filterRows();
        runScripts(current());
      }
      if (changes.some((change) => change.addedNodes && Array.from(change.addedNodes).some(
        (node) => node.nodeType === 1 && (node.tagName === "SCRIPT" || node.querySelector("script[data-eng-consent]"))
      ))) runScripts(current());
    });
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-ed-position", "data-eng-consent", "type"] });
    const languageObserver = new MutationObserver(() => updateUI());
    languageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    synchronize();
    flush();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})();

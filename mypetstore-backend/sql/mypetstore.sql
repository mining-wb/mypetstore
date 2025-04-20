create table account
(
    userid      varchar(80)  not null
        primary key,
    email       varchar(80)  not null,
    firstname   varchar(80)  not null,
    lastname    varchar(80)  not null,
    status      varchar(80)  null,
    addr1       varchar(80)  not null,
    addr2       varchar(40)  null,
    city        varchar(80)  not null,
    state       varchar(80)  not null,
    zip         varchar(20)  not null,
    country     varchar(20)  not null,
    phone       varchar(80)  not null,
    favcategory varchar(255) null
)
    charset = utf8
    row_format = DYNAMIC;

create table admin
(
    id        int auto_increment comment 'id'
        primary key,
    username  varchar(20) null,
    password  varchar(32) null,
    name      varchar(20) null,
    address   varchar(20) null,
    telephone varchar(20) null
)
    charset = utf8
    row_format = DYNAMIC;

create table bannerdata
(
    favcategory varchar(80)  not null
        primary key,
    bannername  varchar(255) null
)
    row_format = DYNAMIC;

create table cart
(
    itemid   varchar(20) null,
    username varchar(20) null,
    quantity int         null
);

create table category
(
    catid varchar(10)  not null
        primary key,
    name  varchar(80)  null,
    descn varchar(255) null,
    price double       null
)
    row_format = DYNAMIC;

create table inventory
(
    itemid varchar(10) not null
        primary key,
    qty    int         not null
)
    row_format = DYNAMIC;

create table language
(
    languageId varchar(11) null,
    languages  varchar(20) null
);

create table lineitem
(
    orderid   int            not null,
    linenum   int            not null,
    itemid    varchar(10)    not null,
    quantity  int            not null,
    unitprice decimal(10, 2) not null,
    primary key (orderid, linenum)
)
    row_format = DYNAMIC;

create table log
(
    logID    int auto_increment
        primary key,
    username varchar(255) null,
    content  varchar(255) null
);

create table orders
(
    orderid         int            not null
        primary key,
    userid          varchar(80)    not null,
    orderdate       date           not null,
    shipaddr1       varchar(80)    not null,
    shipaddr2       varchar(80)    null,
    shipcity        varchar(80)    not null,
    shipstate       varchar(80)    not null,
    shipzip         varchar(20)    not null,
    shipcountry     varchar(20)    not null,
    billaddr1       varchar(80)    not null,
    billaddr2       varchar(80)    null,
    billcity        varchar(80)    not null,
    billstate       varchar(80)    not null,
    billzip         varchar(20)    not null,
    billcountry     varchar(20)    not null,
    courier         varchar(80)    not null,
    totalprice      decimal(10, 2) not null,
    billtofirstname varchar(80)    not null,
    billtolastname  varchar(80)    not null,
    shiptofirstname varchar(80)    not null,
    shiptolastname  varchar(80)    not null,
    creditcard      varchar(80)    not null,
    exprdate        varchar(7)     not null,
    cardtype        varchar(80)    not null,
    locale          varchar(80)    not null,
    isfinished      tinyint(1)     null
)
    row_format = DYNAMIC;

create table orderstatus
(
    orderid   int        not null,
    linenum   int        not null,
    timestamp date       not null,
    status    varchar(2) not null,
    primary key (orderid, linenum)
)
    row_format = DYNAMIC;

create table product
(
    productid varchar(10)  not null
        primary key,
    category  varchar(10)  not null,
    name      varchar(80)  null,
    descn     varchar(255) null,
    constraint fk_product_1
        foreign key (category) references category (catid)
)
    row_format = DYNAMIC;

create index productCat
    on product (category);

create index productName
    on product (name);

create table profile
(
    userid      varchar(80) not null
        primary key,
    langpref    varchar(80) not null,
    favcategory varchar(30) null,
    mylistopt   int         null,
    banneropt   int         null
)
    row_format = DYNAMIC;

create table sequence
(
    name   varchar(30) not null
        primary key,
    nextid int         not null
)
    row_format = DYNAMIC;

create table signon
(
    username varchar(25) not null
        primary key,
    password varchar(25) not null
)
    row_format = DYNAMIC;

create table supplier
(
    suppid int         not null
        primary key,
    name   varchar(80) null,
    status varchar(2)  not null,
    addr1  varchar(80) null,
    addr2  varchar(80) null,
    city   varchar(80) null,
    state  varchar(80) null,
    zip    varchar(5)  null,
    phone  varchar(80) null
)
    row_format = DYNAMIC;

create table item
(
    itemid    varchar(10)    not null
        primary key,
    productid varchar(10)    not null,
    listprice decimal(10, 2) null,
    unitcost  decimal(10, 2) null,
    supplier  int            null,
    status    varchar(8)     null,
    attr1     varchar(80)    null,
    attr2     varchar(80)    null,
    attr3     varchar(80)    null,
    attr4     varchar(80)    null,
    attr5     varchar(80)    null,
    constraint fk_item_1
        foreign key (productid) references product (productid),
    constraint fk_item_2
        foreign key (supplier) references supplier (suppid)
)
    row_format = DYNAMIC;

create index itemProd
    on item (productid);


